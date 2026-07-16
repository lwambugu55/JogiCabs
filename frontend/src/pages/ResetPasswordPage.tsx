import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../lib/api'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const token = searchParams.get('token')
  const isDriver = location.pathname.startsWith('/driver') || searchParams.get('portal') === 'driver'

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const { resetPassword, driverResetPassword } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!token) {
      setError('This link is missing its reset token. Request a new one.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      if (isDriver) {
        await driverResetPassword(token, password)
        navigate('/driver')
      } else {
        const user = await resetPassword(token, password)
        navigate(user.role === 'ADMIN' ? '/admin' : '/trips')
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(16px, 3vw, 40px)',
        background: '#fbf9f9',
        color: '#1b1c1c',
      }}
    >
      <div
        style={{
          maxWidth: 440,
          width: '100%',
          background: '#ffffff',
          borderRadius: 20,
          padding: 'clamp(28px, 5vw, 44px)',
          boxShadow: '0 20px 60px -20px rgba(0,0,0,0.18)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
          <img src="/logo-mark.png?v=3" alt="JogiCabs" style={{ height: 56, width: 'auto', display: 'block', borderRadius: 10 }} />
        </div>

        <h1
          style={{
            fontWeight: 800,
            fontSize: 24,
            letterSpacing: '-0.02em',
            margin: '0 0 8px',
            textAlign: 'center',
            color: '#1b1c1c',
          }}
        >
          Reset Your Password
        </h1>
        <p style={{ fontSize: 13.5, color: '#5f5e5e', textAlign: 'center', margin: '0 0 28px', lineHeight: 1.5 }}>
          Choose a new password for your account.
        </p>

        {!token && (
          <div
            style={{
              background: '#ffdad6',
              border: '1px solid #ba1a1a33',
              color: '#93000a',
              fontSize: 13.5,
              fontWeight: 600,
              padding: '10px 14px',
              borderRadius: 10,
              marginBottom: 20,
            }}
          >
            This link is missing its reset token. Request a new one from the forgot password page.
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                color: '#40493d',
                marginBottom: 8,
              }}
            >
              New Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                style={{
                  width: '100%',
                  padding: '14px 44px 14px 14px',
                  borderRadius: 10,
                  border: '1px solid #e3e2e2',
                  fontSize: 15,
                  fontFamily: "'Inter', sans-serif",
                  background: '#f5f3f3',
                  color: '#1b1c1c',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#707a6c',
                  cursor: 'pointer',
                  padding: 4,
                  display: 'flex',
                }}
              >
                <span className="msi" style={{ fontSize: 20 }}>
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <div>
            <label
              style={{
                display: 'block',
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                color: '#40493d',
                marginBottom: 8,
              }}
            >
              Confirm Password
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
              style={{
                width: '100%',
                padding: 14,
                borderRadius: 10,
                border: '1px solid #e3e2e2',
                fontSize: 15,
                fontFamily: "'Inter', sans-serif",
                background: '#f5f3f3',
                color: '#1b1c1c',
              }}
            />
          </div>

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

          <button
            type="submit"
            disabled={submitting || !token}
            style={{
              width: '100%',
              padding: 16,
              borderRadius: 10,
              border: 'none',
              background: '#145C30',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: 15,
              cursor: submitting || !token ? 'default' : 'pointer',
              opacity: submitting || !token ? 0.7 : 1,
              marginTop: 4,
              boxShadow: '0 8px 20px -6px rgba(20,92,48,0.4)',
            }}
          >
            {submitting ? 'Please wait…' : 'Reset Password & Continue'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: 13, color: '#707a6c', marginTop: 22 }}>
          <Link to={isDriver ? '/auth?portal=driver' : '/auth'} style={{ color: '#145C30', fontWeight: 600, textDecoration: 'none' }}>
            ← Back to log in
          </Link>
        </p>
      </div>
    </div>
  )
}
