import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../lib/api'

type LoginPortal = 'passenger' | 'driver'
type Mode = 'login' | 'signup'

export default function AuthPage() {
  const [searchParams] = useSearchParams()
  const [loginPortal, setLoginPortal] = useState<LoginPortal>(searchParams.get('portal') === 'driver' ? 'driver' : 'passenger')
  const [mode, setMode] = useState<Mode>('signup')
  const [showPassword, setShowPassword] = useState(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [ssoNotice, setSsoNotice] = useState<string | null>(null)

  const { login, signup, loginDriver } = useAuth()
  const navigate = useNavigate()

  const isSignup = mode === 'signup'
  const isDriverLogin = mode === 'login' && loginPortal === 'driver'

  const formTitle = isSignup ? 'Create an account' : isDriverLogin ? 'Driver Log In' : 'Log In'
  const toggleLabel = isSignup ? 'Have an account? Log In' : 'New here? Sign Up'
  const submitLabel = submitting ? 'Please wait…' : isSignup ? 'Create Account' : 'Log In'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSsoNotice(null)
    setSubmitting(true)
    try {
      if (isSignup) {
        await signup({ name, email, phone: phone ? `+254 ${phone}` : undefined, password })
        navigate('/trips')
      } else if (isDriverLogin) {
        await loginDriver(email, password)
        navigate('/driver')
      } else {
        const user = await login(email, password)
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
          maxWidth: 1100,
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
          background: '#ffffff',
          borderRadius: 20,
          overflow: 'hidden',
          boxShadow: '0 20px 60px -20px rgba(0,0,0,0.18)',
          minHeight: 'clamp(400px, 70vh, 680px)',
        }}
      >
        {/* Left: brand panel */}
        <div
          style={{
            background: '#145C30',
            color: '#ffffff',
            padding: 'clamp(32px, 5vw, 56px)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 32,
            minHeight: 'clamp(260px, 40vh, 100%)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              right: -80,
              bottom: -80,
              width: 300,
              height: 300,
              borderRadius: '50%',
              background: 'rgba(201,155,74,0.12)',
              filter: 'blur(30px)',
            }}
          />

          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <img src="/logo-full.png?v=3" alt="JogiCabs" style={{ height: 64, width: 'auto', display: 'block', borderRadius: 10 }} />
          </div>

          <h1
            style={{
              position: 'relative',
              fontWeight: 800,
              fontSize: 'clamp(26px, 3.6vw, 36px)',
              lineHeight: 1.2,
              letterSpacing: '-0.02em',
              margin: 0,
              maxWidth: 420,
            }}
          >
            The most reliable way to navigate Kenya's bustling streets.
          </h1>

          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              background: 'rgba(46,125,50,0.3)',
              backdropFilter: 'blur(8px)',
              padding: 20,
              borderRadius: 16,
              border: '1px solid rgba(255,255,255,0.12)',
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.18)',
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: 14,
              }}
            >
              SO
            </div>
            <div>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, fontStyle: 'italic' }}>
                "JogiCabs transformed my daily commute. Dependable, clean, and always on time."
              </p>
              <p
                style={{
                  margin: '6px 0 0',
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  color: '#e8c77a',
                }}
              >
                Samuel O., Regular Commuter
              </p>
            </div>
          </div>
        </div>

        {/* Right: form panel */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'clamp(24px, 5vw, 56px)' }}>
          <div style={{ width: '100%', maxWidth: 400 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 24 }}>
              <h2 style={{ fontWeight: 800, fontSize: 24, letterSpacing: '-0.02em', margin: 0, color: '#1b1c1c' }}>
                {formTitle}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setMode((m) => (m === 'login' ? 'signup' : 'login'))
                  setError(null)
                  setSsoNotice(null)
                }}
                style={{ background: 'none', border: 'none', color: '#145C30', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
              >
                {toggleLabel}
              </button>
            </div>

            {mode === 'login' && (
              <button
                type="button"
                onClick={() => {
                  setLoginPortal((p) => (p === 'driver' ? 'passenger' : 'driver'))
                  setError(null)
                }}
                style={{
                  display: 'block',
                  background: 'none',
                  border: 'none',
                  color: '#5f5e5e',
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: 0,
                  marginBottom: 20,
                }}
              >
                {isDriverLogin ? 'Are you a passenger? Log in here' : 'Are you a driver? Log in here'}
              </button>
            )}

            {!isDriverLogin && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
              <button
                type="button"
                onClick={() => setSsoNotice('Google sign-in is not connected yet — use email below.')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: 12,
                  borderRadius: 10,
                  border: '1px solid #bfcaba',
                  background: '#ffffff',
                  fontWeight: 700,
                  fontSize: 11,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: '#1b1c1c',
                  cursor: 'pointer',
                }}
              >
                <svg width="16" height="16" viewBox="0 0 48 48">
                  <path
                    fill="#FFC107"
                    d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6.1 29.5 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.5Z"
                  />
                  <path
                    fill="#FF3D00"
                    d="m6.3 14.7 6.6 4.8C14.6 15.9 18.9 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6.1 29.5 4 24 4 16.3 4 9.7 8.3 6.3 14.7Z"
                  />
                  <path
                    fill="#4CAF50"
                    d="M24 44c5.3 0 10.2-2 13.8-5.4l-6.4-5.4C29.3 34.7 26.8 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.6 39.6 16.3 44 24 44Z"
                  />
                  <path
                    fill="#1976D2"
                    d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.2 5.6l6.4 5.4C40.8 36.5 44 30.8 44 24c0-1.3-.1-2.7-.4-3.5Z"
                  />
                </svg>
                Google
              </button>
              <button
                type="button"
                onClick={() => setSsoNotice('Apple sign-in is not connected yet — use email below.')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: 12,
                  borderRadius: 10,
                  border: '1px solid #bfcaba',
                  background: '#ffffff',
                  fontWeight: 700,
                  fontSize: 11,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: '#1b1c1c',
                  cursor: 'pointer',
                }}
              >
                <span className="msi" style={{ fontSize: 18, fontVariationSettings: "'FILL' 1" }}>
                  apps
                </span>
                Apple
              </button>
            </div>
            )}

            {ssoNotice && !isDriverLogin && (
              <div
                style={{
                  background: '#f5f3f3',
                  border: '1px solid #e3e2e2',
                  color: '#40493d',
                  fontSize: 12.5,
                  fontWeight: 600,
                  padding: '9px 14px',
                  borderRadius: 10,
                  marginBottom: 16,
                  textAlign: 'center',
                }}
              >
                {ssoNotice}
              </div>
            )}

            {!isDriverLogin && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <div style={{ flex: 1, height: 1, background: '#e3e2e2' }} />
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  color: '#707a6c',
                }}
              >
                or with email
              </span>
              <div style={{ flex: 1, height: 1, background: '#e3e2e2' }} />
            </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {isSignup && (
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
                    Full Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Wanjiku Mwangi"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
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
              )}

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
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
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

              {isSignup && (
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
                        fontSize: 15,
                        color: '#5f5e5e',
                        background: '#f5f3f3',
                      }}
                    >
                      +254
                    </div>
                    <input
                      type="tel"
                      placeholder="7XX XXX XXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      style={{
                        flex: 1,
                        minWidth: 0,
                        padding: 14,
                        borderRadius: '0 10px 10px 0',
                        border: '1px solid #e3e2e2',
                        fontSize: 15,
                        fontFamily: "'Inter', sans-serif",
                        background: '#f5f3f3',
                        color: '#1b1c1c',
                      }}
                    />
                  </div>
                </div>
              )}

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
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={isSignup ? 6 : undefined}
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

              {isSignup && (
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                    fontSize: 12.5,
                    color: '#5f5e5e',
                    lineHeight: 1.5,
                    paddingTop: 2,
                  }}
                >
                  <input type="checkbox" required style={{ marginTop: 2, width: 16, height: 16, accentColor: '#145C30' }} />
                  I agree to the Terms of Service and Privacy Policy.
                </label>
              )}

              {!isSignup && (
                <p style={{ textAlign: 'right', margin: '-6px 0 0' }}>
                  <Link
                    to={isDriverLogin ? '/forgot-password?portal=driver' : '/forgot-password'}
                    style={{ color: '#145C30', fontWeight: 600, fontSize: 12.5, textDecoration: 'none' }}
                  >
                    Forgot password?
                  </Link>
                </p>
              )}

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
                disabled={submitting}
                style={{
                  width: '100%',
                  padding: 16,
                  borderRadius: 10,
                  border: 'none',
                  background: '#145C30',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: 15,
                  cursor: submitting ? 'default' : 'pointer',
                  opacity: submitting ? 0.7 : 1,
                  marginTop: 4,
                  boxShadow: '0 8px 20px -6px rgba(20,92,48,0.4)',
                }}
              >
                {submitLabel}
              </button>
            </form>

            <p style={{ textAlign: 'center', fontSize: 13, color: '#707a6c', marginTop: 22 }}>
              <Link to="/" style={{ color: '#145C30', fontWeight: 600, textDecoration: 'none' }}>
                ← Back to home
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
