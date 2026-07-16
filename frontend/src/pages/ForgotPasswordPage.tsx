import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../lib/api'

export default function ForgotPasswordPage() {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const isDriver = location.pathname.startsWith('/driver') || searchParams.get('portal') === 'driver'

  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  const { forgotPassword, driverForgotPassword } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      if (isDriver) {
        await driverForgotPassword(email)
      } else {
        await forgotPassword(email)
      }
      setSent(true)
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
          Forgot Password
        </h1>
        <p style={{ fontSize: 13.5, color: '#5f5e5e', textAlign: 'center', margin: '0 0 28px', lineHeight: 1.5 }}>
          {sent
            ? "If an account exists for that email, we've sent a reset link."
            : `Enter your ${isDriver ? 'driver ' : ''}account email and we'll send you a link to reset your password.`}
        </p>

        {!sent && (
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
              {submitting ? 'Please wait…' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <p style={{ textAlign: 'center', fontSize: 13, color: '#707a6c', marginTop: 22 }}>
          <Link to={isDriver ? '/auth?portal=driver' : '/auth'} style={{ color: '#145C30', fontWeight: 600, textDecoration: 'none' }}>
            ← Back to log in
          </Link>
        </p>
      </div>
    </div>
  )
}
