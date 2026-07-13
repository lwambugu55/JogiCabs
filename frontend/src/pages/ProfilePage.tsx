import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import { useAuth } from '../context/AuthContext'
import { api, ApiError, type Profile } from '../lib/api'
import { initialsOf } from '../lib/format'

const ROLE_LABEL: Record<Profile['role'], string> = {
  PASSENGER: 'Passenger',
  DRIVER: 'Driver',
  ADMIN: 'Admin',
}

export default function ProfilePage() {
  const { auth, logout } = useAuth()
  const navigate = useNavigate()

  const [profile, setProfile] = useState<Profile | null>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showSaved, setShowSaved] = useState(false)
  const savedTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  useEffect(() => () => clearTimeout(savedTimer.current), [])

  useEffect(() => {
    if (!auth) return
    let cancelled = false
    api
      .getProfile(auth.user.id, auth.token)
      .then(({ user }) => {
        if (cancelled) return
        setProfile(user)
        setName(user.name)
        setPhone(user.phone ?? '')
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Could not load your profile.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [auth])

  if (!auth) return <Navigate to="/auth" replace />

  const save = async () => {
    setError(null)
    try {
      const { user } = await api.updateProfile(auth.user.id, { name, phone }, auth.token)
      setProfile(user)
      setShowSaved(true)
      clearTimeout(savedTimer.current)
      savedTimer.current = setTimeout(() => setShowSaved(false), 2200)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save your changes.')
    }
  }

  const toggleNotif = async (key: 'notifSms' | 'notifEmail') => {
    if (!profile) return
    const next = { ...profile, [key]: !profile[key] }
    setProfile(next)
    try {
      await api.updateProfile(auth.user.id, { [key]: next[key] }, auth.token)
    } catch {
      setProfile(profile)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/auth')
  }

  const handleDeleteAccount = async () => {
    setDeleteError(null)
    setDeleting(true)
    try {
      await api.deleteAccount(auth.user.id, auth.token)
      logout()
      navigate('/')
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : 'Could not delete your account.')
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#fbf9f9', color: '#1b1c1c' }}>
        <Header />
        <div style={{ maxWidth: 720, margin: '0 auto', padding: 40, color: '#5f5e5e', fontSize: 14 }}>Loading…</div>
      </div>
    )
  }

  const memberSince = profile
    ? new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : ''

  return (
    <div style={{ minHeight: '100vh', background: '#fbf9f9', color: '#1b1c1c' }}>
      <Header />

      <div
        style={{
          maxWidth: 720,
          margin: '0 auto',
          padding: 'clamp(24px, 4vw, 40px) clamp(16px, 4vw, 40px) 80px',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        {error && (
          <div
            style={{
              background: '#ffdad6',
              border: '1px solid #ba1a1a33',
              color: '#93000a',
              fontSize: 13.5,
              fontWeight: 600,
              padding: '10px 14px',
              borderRadius: 10,
            }}
          >
            {error}
          </div>
        )}

        {/* Profile header card */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e3e2e2',
            borderRadius: 16,
            padding: 24,
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            flexWrap: 'wrap',
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: '#1f5c34',
              color: '#dcefe0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: 22,
              flexShrink: 0,
            }}
          >
            {initialsOf(name || auth.user.name)}
          </div>
          <div style={{ flex: 1, minWidth: 160 }}>
            <div style={{ fontWeight: 800, fontSize: 19, color: '#1b1c1c' }}>{name}</div>
            <div style={{ fontSize: 13, color: '#5f5e5e', marginTop: 2 }}>
              {ROLE_LABEL[auth.user.role]} · Member since {memberSince}
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: '#e6efe8',
              color: '#145C30',
              padding: '6px 14px',
              borderRadius: 9999,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <span className="msi" style={{ fontSize: 15 }}>
              verified
            </span>{' '}
            Verified
          </div>
        </div>

        {/* Personal details */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e3e2e2',
            borderRadius: 16,
            padding: 24,
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
          }}
        >
          <h2 style={{ margin: '0 0 18px', fontWeight: 700, fontSize: 17, color: '#1b1c1c' }}>Personal Details</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#40493d',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: 8,
                }}
              >
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '13px 14px',
                  borderRadius: 10,
                  border: '1px solid #e3e2e2',
                  fontSize: 14.5,
                  fontFamily: "'Inter', sans-serif",
                  background: '#f5f3f3',
                  color: '#1b1c1c',
                }}
              />
            </div>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#40493d',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: 8,
                }}
              >
                Phone Number
              </label>
              <div style={{ display: 'flex' }}>
                <div
                  style={{
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 14px',
                    borderRadius: '10px 0 0 10px',
                    border: '1px solid #e3e2e2',
                    borderRight: '1px solid #bfcaba',
                    fontSize: 14.5,
                    color: '#5f5e5e',
                    background: '#f5f3f3',
                  }}
                >
                  +254
                </div>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: '13px 14px',
                    borderRadius: '0 10px 10px 0',
                    border: '1px solid #e3e2e2',
                    fontSize: 14.5,
                    fontFamily: "'Inter', sans-serif",
                    background: '#f5f3f3',
                    color: '#1b1c1c',
                  }}
                />
              </div>
            </div>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#40493d',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: 8,
                }}
              >
                Email Address
              </label>
              <input
                type="email"
                value={profile?.email ?? ''}
                disabled
                style={{
                  width: '100%',
                  padding: '13px 14px',
                  borderRadius: 10,
                  border: '1px solid #e3e2e2',
                  fontSize: 14.5,
                  fontFamily: "'Inter', sans-serif",
                  background: '#efeded',
                  color: '#5f5e5e',
                }}
              />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 18 }}>
            <button
              onClick={save}
              style={{
                padding: '12px 26px',
                borderRadius: 10,
                border: 'none',
                background: '#145C30',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              Save Changes
            </button>
            {showSaved && (
              <span style={{ fontSize: 13, color: '#145C30', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="msi" style={{ fontSize: 17 }}>
                  check_circle
                </span>
                Saved
              </span>
            )}
          </div>
        </div>

        {/* Notification preferences */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e3e2e2',
            borderRadius: 16,
            padding: 24,
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
          }}
        >
          <h2 style={{ margin: '0 0 18px', fontWeight: 700, fontSize: 17, color: '#1b1c1c' }}>Notifications</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 14.5, fontWeight: 600, color: '#1b1c1c' }}>SMS Updates</div>
                <div style={{ fontSize: 12.5, color: '#5f5e5e' }}>Quote and trip status via text message</div>
              </div>
              <button
                onClick={() => toggleNotif('notifSms')}
                style={{
                  width: 44,
                  height: 24,
                  borderRadius: 9999,
                  border: 'none',
                  cursor: 'pointer',
                  background: profile?.notifSms ? '#145C30' : '#bfcaba',
                  position: 'relative',
                  padding: 0,
                  flexShrink: 0,
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    top: 2,
                    left: profile?.notifSms ? 22 : 2,
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    background: '#ffffff',
                    transition: 'left 0.15s ease',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                  }}
                />
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 14.5, fontWeight: 600, color: '#1b1c1c' }}>Email Receipts</div>
                <div style={{ fontSize: 12.5, color: '#5f5e5e' }}>Trip receipts and account updates</div>
              </div>
              <button
                onClick={() => toggleNotif('notifEmail')}
                style={{
                  width: 44,
                  height: 24,
                  borderRadius: 9999,
                  border: 'none',
                  cursor: 'pointer',
                  background: profile?.notifEmail ? '#145C30' : '#bfcaba',
                  position: 'relative',
                  padding: 0,
                  flexShrink: 0,
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    top: 2,
                    left: profile?.notifEmail ? 22 : 2,
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    background: '#ffffff',
                    transition: 'left 0.15s ease',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                  }}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Account actions */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e3e2e2',
            borderRadius: 16,
            padding: 8,
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '14px 16px',
              color: '#1b1c1c',
              background: 'none',
              border: 'none',
              textAlign: 'left',
              fontWeight: 600,
              fontSize: 14.5,
              borderRadius: 10,
              cursor: 'pointer',
              fontFamily: "'Inter', sans-serif",
            }}
          >
            <span className="msi" style={{ fontSize: 20, color: '#5f5e5e' }}>
              logout
            </span>{' '}
            Log Out
          </button>
          <button
            onClick={() => {
              setDeleteModalOpen(true)
              setDeleteConfirmText('')
              setDeleteError(null)
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '14px 16px',
              color: '#ba1a1a',
              background: 'none',
              border: 'none',
              textAlign: 'left',
              fontWeight: 600,
              fontSize: 14.5,
              borderRadius: 10,
              cursor: 'pointer',
              fontFamily: "'Inter', sans-serif",
            }}
          >
            <span className="msi" style={{ fontSize: 20 }}>
              delete
            </span>{' '}
            Delete Account
          </button>
        </div>
      </div>

      {deleteModalOpen && (
        <div
          onClick={() => !deleting && setDeleteModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(20,24,22,0.45)',
            zIndex: 60,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: 16,
              padding: 28,
              maxWidth: 420,
              width: '100%',
              boxShadow: '0 20px 60px -20px rgba(0,0,0,0.4)',
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                background: '#ffdad6',
                color: '#ba1a1a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
              }}
            >
              <span className="msi" style={{ fontSize: 22 }}>
                warning
              </span>
            </div>
            <h2 style={{ fontWeight: 800, fontSize: 19, margin: '0 0 8px', color: '#1b1c1c' }}>Delete your account?</h2>
            <p style={{ fontSize: 13.5, color: '#5f5e5e', lineHeight: 1.6, margin: '0 0 18px' }}>
              This permanently deletes your account. Your past trip history is kept for records, but you won't be
              able to log in again. This cannot be undone.
            </p>
            <label
              style={{
                display: 'block',
                fontSize: 11,
                fontWeight: 700,
                color: '#40493d',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: 8,
              }}
            >
              Type DELETE to confirm
            </label>
            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: 10,
                border: '1px solid #e3e2e2',
                fontSize: 14.5,
                fontFamily: "'Inter', sans-serif",
                background: '#f5f3f3',
                color: '#1b1c1c',
                marginBottom: deleteError ? 12 : 20,
              }}
            />
            {deleteError && (
              <div
                style={{
                  background: '#ffdad6',
                  border: '1px solid #ba1a1a33',
                  color: '#93000a',
                  fontSize: 13,
                  fontWeight: 600,
                  padding: '9px 14px',
                  borderRadius: 10,
                  marginBottom: 20,
                }}
              >
                {deleteError}
              </div>
            )}
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => setDeleteModalOpen(false)}
                disabled={deleting}
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  borderRadius: 10,
                  border: '1px solid #e3e2e2',
                  background: '#ffffff',
                  color: '#1b1c1c',
                  fontWeight: 700,
                  fontSize: 13.5,
                  cursor: 'pointer',
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleteConfirmText !== 'DELETE' || deleting}
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  borderRadius: 10,
                  border: 'none',
                  background: deleteConfirmText === 'DELETE' ? '#ba1a1a' : '#e3a8a3',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: 13.5,
                  cursor: deleteConfirmText === 'DELETE' && !deleting ? 'pointer' : 'default',
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                {deleting ? 'Deleting…' : 'Delete Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
