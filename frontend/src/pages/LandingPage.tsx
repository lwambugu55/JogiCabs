import { useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import FleetMap from '../components/FleetMap'
import { useAuth } from '../context/AuthContext'
import { api, ApiError } from '../lib/api'

const HERO_IMAGE = 'https://picsum.photos/seed/jogicabs-nairobi-hero/1600/1000'
const CORPORATE_IMAGE = 'https://picsum.photos/seed/jogicabs-executive-suv/1000/800'

type Stopover = { id: number; value: string }

const STEPS = [
  { num: '1', title: 'Tell us your route', desc: 'Enter pickup, drop-off, and any stops along the way.' },
  { num: '2', title: 'We calculate a fair quote', desc: 'Our dispatch team reviews your route and prepares a price.' },
  { num: '3', title: 'Confirm & ride', desc: 'Accept the quote via SMS or email, and your driver is on the way.' },
]

function isValidPhone(phone: string) {
  return phone.replace(/\D/g, '').length >= 9
}

function toLocalDatetimeInput(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function isFuturePickup(value: string) {
  if (!value) return false
  const t = new Date(value).getTime()
  return !Number.isNaN(t) && t >= Date.now() - 5 * 60_000
}

export default function LandingPage() {
  const { auth } = useAuth()
  const [pickup, setPickup] = useState('')
  const [pickupAt, setPickupAt] = useState('')
  const [destination, setDestination] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [stopovers, setStopovers] = useState<Stopover[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [showError, setShowError] = useState(false)
  const [referenceId, setReferenceId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [shareCopied, setShareCopied] = useState(false)

  const addStopover = () => setStopovers((s) => [...s, { id: Date.now() + Math.random(), value: '' }])
  const removeStopover = (id: number) => setStopovers((s) => s.filter((st) => st.id !== id))
  const updateStopover = (id: number, value: string) =>
    setStopovers((s) => s.map((st) => (st.id === id ? { ...st, value } : st)))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pickup.trim() || !destination.trim() || !isValidPhone(phone) || !isFuturePickup(pickupAt)) {
      setShowError(true)
      return
    }
    setShowError(false)
    setSubmitError(null)
    setSubmitting(true)
    try {
      const { referenceId } = await api.requestQuote(
        {
          pickup,
          pickupAt: new Date(pickupAt).toISOString(),
          dropoff: destination,
          stops: stopovers.map((s) => s.value).filter(Boolean),
          name,
          phone: `+254 ${phone}`,
          email,
        },
        auth?.token
      )
      setReferenceId(referenceId)
      setSubmitted(true)
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Could not submit your request. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    setPickup('')
    setPickupAt('')
    setDestination('')
    setName('')
    setPhone('')
    setEmail('')
    setStopovers([])
    setSubmitted(false)
    setShowError(false)
    setReferenceId('')
    setSubmitError(null)
  }

  const handleShare = async () => {
    const shareData = {
      title: 'JogiCabs — Safe Rides. Every Time.',
      text: 'Book a reliable ride across Kenya with JogiCabs.',
      url: window.location.origin,
    }
    if (navigator.share) {
      try {
        await navigator.share(shareData)
      } catch {
        // user cancelled the share sheet — ignore
      }
      return
    }
    try {
      await navigator.clipboard.writeText(shareData.url)
      setShareCopied(true)
      setTimeout(() => setShareCopied(false), 2000)
    } catch {
      // clipboard unavailable — nothing more we can do without a UI to paste into
    }
  }

  const filledBorder = '#e3e2e2'
  const errBorder = '#ba1a1a'
  const pickupBorder = showError && !pickup.trim() ? errBorder : filledBorder
  const pickupAtBorder = showError && !isFuturePickup(pickupAt) ? errBorder : filledBorder
  const destinationBorder = showError && !destination.trim() ? errBorder : filledBorder
  const phoneBorder = showError && !isValidPhone(phone) ? errBorder : filledBorder
  const minPickupAt = toLocalDatetimeInput(new Date(Date.now() + 5 * 60_000))

  return (
    <div style={{ minHeight: '100vh', background: '#fbf9f9', color: '#1b1c1c' }}>
      <Header />

      {/* Hero */}
      <section
        style={{
          position: 'relative',
          minHeight: 'clamp(560px, 80vh, 820px)',
          display: 'flex',
          alignItems: 'center',
          overflow: 'hidden',
        }}
      >
        <img
          src={HERO_IMAGE}
          alt="Nairobi skyline at golden hour"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(10,15,10,0.35) 0%, rgba(10,15,10,0.55) 100%)',
          }}
        />

        <div
          style={{
            position: 'relative',
            zIndex: 10,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
            gap: 'clamp(24px, 5vw, 56px)',
            alignItems: 'center',
            maxWidth: 1280,
            margin: '0 auto',
            padding: 'clamp(32px, 6vw, 64px) clamp(16px, 4vw, 40px)',
            width: '100%',
          }}
        >
          {/* Left: copy */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, color: '#ffffff' }}>
            <h1
              style={{
                fontWeight: 800,
                fontSize: 'clamp(30px, 4.6vw, 46px)',
                lineHeight: 1.15,
                letterSpacing: '-0.02em',
                margin: 0,
              }}
            >
              Reliable Journeys,
              <br />
              <span style={{ color: '#e8c77a' }}>Unmatched Service.</span>
            </h1>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  background: 'rgba(0,0,0,0.35)',
                  padding: '9px 14px',
                  borderRadius: 9999,
                }}
              >
                <span
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    background: '#145C30',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <span className="msi" style={{ color: '#ffffff', fontSize: 12 }}>
                    check
                  </span>
                </span>
                <span style={{ fontSize: 12, fontWeight: 600 }}>Vetted Drivers</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: 'rgba(0,0,0,0.35)',
                  padding: '9px 16px',
                  borderRadius: 9999,
                }}
              >
                <span style={{ fontSize: 12, fontWeight: 600 }}>Premium Fleet</span>
              </div>
            </div>
          </div>

          {/* Right: Quote card */}
          <div>
            {submitted ? (
              <div
                style={{
                  background: 'rgba(255,255,255,0.97)',
                  backdropFilter: 'blur(8px)',
                  borderRadius: 24,
                  padding: 'clamp(28px, 4vw, 40px)',
                  boxShadow: '0 20px 60px -20px rgba(0,0,0,0.4)',
                  textAlign: 'center',
                  animation: 'popIn 0.35s ease',
                }}
              >
                <div
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: '50%',
                    background: 'rgba(46,125,50,0.14)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 18px',
                    position: 'relative',
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: '50%',
                      background: 'rgba(46,125,50,0.14)',
                      animation: 'pulseSoft 3s infinite ease-in-out',
                    }}
                  />
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: '50%',
                      background: '#145C30',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                    }}
                  >
                    <span
                      className="msi"
                      style={{ color: '#ffffff', fontSize: 24, fontVariationSettings: "'FILL' 1" }}
                    >
                      check_circle
                    </span>
                  </div>
                </div>
                <h3 style={{ fontWeight: 800, fontSize: 22, margin: '0 0 10px', color: '#1b1c1c' }}>
                  Request Received!
                </h3>
                <p style={{ fontSize: 15, lineHeight: 1.6, color: '#5f5e5e', margin: '0 0 22px' }}>
                  Our dispatch team is calculating your route. You will receive an SMS/Email quote shortly.
                </p>
                <div
                  style={{
                    background: '#f5f3f3',
                    border: '1px solid #e3e2e2',
                    borderRadius: 12,
                    padding: '14px 16px',
                    textAlign: 'left',
                    fontSize: 14,
                    color: '#40493d',
                    marginBottom: 20,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span
                      style={{
                        color: '#707a6c',
                        fontSize: 11,
                        fontWeight: 700,
                        letterSpacing: '0.05em',
                        textTransform: 'uppercase',
                      }}
                    >
                      Reference
                    </span>
                    <span style={{ fontWeight: 700, color: '#145C30' }}>{referenceId}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span
                      style={{
                        color: '#707a6c',
                        fontSize: 11,
                        fontWeight: 700,
                        letterSpacing: '0.05em',
                        textTransform: 'uppercase',
                      }}
                    >
                      Route
                    </span>
                    <span style={{ fontWeight: 600, textAlign: 'right' }}>
                      {pickup} → {destination}
                    </span>
                  </div>
                </div>
                <button
                  onClick={resetForm}
                  style={{
                    width: '100%',
                    padding: 14,
                    borderRadius: 9999,
                    border: '1.5px solid #bfcaba',
                    background: '#fbf9f9',
                    color: '#145C30',
                    fontWeight: 700,
                    fontSize: 12,
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                  }}
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                style={{
                  background: '#ffffff',
                  borderRadius: 20,
                  padding: 'clamp(24px, 4vw, 32px)',
                  boxShadow: '0 20px 60px -20px rgba(0,0,0,0.4)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                <h3
                  style={{
                    fontWeight: 700,
                    fontSize: 19,
                    margin: 0,
                    color: '#145C30',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <span className="msi" style={{ fontSize: 20 }}>
                    request_quote
                  </span>{' '}
                  Request a Quote
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <div style={{ position: 'relative', borderBottom: `1px solid ${pickupBorder}` }}>
                    <span
                      className="msi"
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#707a6c',
                        fontSize: 19,
                      }}
                    >
                      location_on
                    </span>
                    <input
                      type="text"
                      placeholder="Pickup Location"
                      value={pickup}
                      onChange={(e) => setPickup(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px 4px 12px 30px',
                        border: 'none',
                        fontSize: 14.5,
                        fontFamily: "'Inter', sans-serif",
                        background: 'transparent',
                        color: '#1b1c1c',
                      }}
                    />
                  </div>

                  <div style={{ position: 'relative', borderBottom: `1px solid ${pickupAtBorder}` }}>
                    <span
                      className="msi"
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#707a6c',
                        fontSize: 19,
                      }}
                    >
                      schedule
                    </span>
                    <input
                      type="datetime-local"
                      aria-label="Pickup date and time"
                      value={pickupAt}
                      min={minPickupAt}
                      onChange={(e) => setPickupAt(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px 4px 12px 30px',
                        border: 'none',
                        fontSize: 14.5,
                        fontFamily: "'Inter', sans-serif",
                        background: 'transparent',
                        color: pickupAt ? '#1b1c1c' : '#707a6c',
                      }}
                    />
                  </div>

                  {stopovers.map((stop) => (
                    <div key={stop.id} style={{ position: 'relative', borderBottom: '1px solid #e3e2e2' }}>
                      <span
                        className="msi"
                        style={{
                          position: 'absolute',
                          left: 0,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: '#707a6c',
                          fontSize: 17,
                        }}
                      >
                        fiber_manual_record
                      </span>
                      <input
                        type="text"
                        placeholder="Stopover"
                        value={stop.value}
                        onChange={(e) => updateStopover(stop.id, e.target.value)}
                        style={{
                          width: '100%',
                          padding: '12px 30px 12px 30px',
                          border: 'none',
                          fontSize: 14.5,
                          fontFamily: "'Inter', sans-serif",
                          background: 'transparent',
                          color: '#1b1c1c',
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => removeStopover(stop.id)}
                        aria-label="Remove stopover"
                        style={{
                          position: 'absolute',
                          right: 0,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          border: 'none',
                          background: '#e9e8e7',
                          color: '#5f5e5e',
                          fontSize: 13,
                          lineHeight: 1,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}

                  <div style={{ position: 'relative', borderBottom: `1px solid ${destinationBorder}` }}>
                    <span
                      className="msi"
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#707a6c',
                        fontSize: 19,
                      }}
                    >
                      flag
                    </span>
                    <input
                      type="text"
                      placeholder="Destination"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px 4px 12px 30px',
                        border: 'none',
                        fontSize: 14.5,
                        fontFamily: "'Inter', sans-serif",
                        background: 'transparent',
                        color: '#1b1c1c',
                      }}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={addStopover}
                    style={{
                      alignSelf: 'flex-start',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      background: 'none',
                      border: 'none',
                      color: '#145C30',
                      fontWeight: 700,
                      fontSize: 12.5,
                      cursor: 'pointer',
                      padding: '8px 0 2px',
                    }}
                  >
                    <span className="msi" style={{ fontSize: 15 }}>
                      add_circle
                    </span>{' '}
                    Add Stopover
                  </button>
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid #e3e2e2', margin: '4px 0' }} />

                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px 4px',
                      border: 'none',
                      borderBottom: '1px solid #e3e2e2',
                      fontSize: 14.5,
                      fontFamily: "'Inter', sans-serif",
                      background: 'transparent',
                      color: '#1b1c1c',
                    }}
                  />

                  <div style={{ display: 'flex', gap: 10, borderBottom: `1px solid ${phoneBorder}` }}>
                    <div
                      style={{
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        padding: '12px 0',
                        fontSize: 14.5,
                        color: '#5f5e5e',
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
                        padding: '12px 4px',
                        border: 'none',
                        fontSize: 14.5,
                        fontFamily: "'Inter', sans-serif",
                        background: 'transparent',
                        color: '#1b1c1c',
                      }}
                    />
                  </div>

                  <input
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px 4px',
                      border: 'none',
                      borderBottom: '1px solid #e3e2e2',
                      fontSize: 14.5,
                      fontFamily: "'Inter', sans-serif",
                      background: 'transparent',
                      color: '#1b1c1c',
                    }}
                  />
                </div>

                {showError && (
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
                    Please fill in pickup, destination, a future pickup time, and a valid phone number.
                  </div>
                )}

                {submitError && (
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
                    {submitError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    width: '100%',
                    padding: 15,
                    borderRadius: 10,
                    border: 'none',
                    background: '#145C30',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: 15,
                    cursor: submitting ? 'default' : 'pointer',
                    opacity: submitting ? 0.7 : 1,
                    letterSpacing: '-0.01em',
                    marginTop: 6,
                  }}
                >
                  {submitting ? 'Submitting…' : 'Calculate Estimate'}
                </button>
                <p style={{ textAlign: 'center', fontSize: 12, color: '#707a6c', margin: '-6px 0 0' }}>
                  Manual review — a real quote reaches you by SMS or email, typically within 15 minutes.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Corporate travel */}
      <section style={{ padding: 'clamp(48px, 8vw, 96px) clamp(16px, 4vw, 40px)', background: '#ffffff' }}>
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))',
            gap: 'clamp(32px, 5vw, 64px)',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <span
              style={{
                display: 'inline-block',
                alignSelf: 'flex-start',
                background: '#7a5c1a',
                color: '#fbf1de',
                fontWeight: 700,
                fontSize: 11,
                letterSpacing: '0.05em',
                padding: '6px 14px',
                borderRadius: 9999,
                textTransform: 'uppercase',
              }}
            >
              For Business
            </span>
            <h2
              style={{
                fontWeight: 800,
                fontSize: 'clamp(26px, 3.5vw, 36px)',
                letterSpacing: '-0.02em',
                margin: 0,
                color: '#1b1c1c',
              }}
            >
              Empower Your Team with Corporate Travel Solutions
            </h2>
            <p style={{ fontSize: 16, lineHeight: 1.7, color: '#5f5e5e', margin: 0, maxWidth: 480 }}>
              Streamline your company's logistics with our dedicated dashboard, monthly invoicing, and priority
              support — executive transport that mirrors your brand's professionalism.
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 16,
              }}
            >
              <div
                style={{
                  padding: 22,
                  background: '#ffffff',
                  border: '1px solid #e3e2e2',
                  borderRadius: 16,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                }}
              >
                <span className="msi" style={{ color: '#145C30', fontSize: 28, fontVariationSettings: "'FILL' 1" }}>
                  analytics
                </span>
                <h3 style={{ fontWeight: 700, fontSize: 17, margin: '14px 0 6px', color: '#1b1c1c' }}>
                  Expense Tracking
                </h3>
                <p style={{ fontSize: 13.5, color: '#40493d', margin: 0, lineHeight: 1.5 }}>
                  Detailed monthly reporting for all team travel.
                </p>
              </div>
              <div
                style={{
                  padding: 22,
                  background: '#ffffff',
                  border: '1px solid #e3e2e2',
                  borderRadius: 16,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                }}
              >
                <span className="msi" style={{ color: '#145C30', fontSize: 28, fontVariationSettings: "'FILL' 1" }}>
                  support_agent
                </span>
                <h3 style={{ fontWeight: 700, fontSize: 17, margin: '14px 0 6px', color: '#1b1c1c' }}>
                  24/7 Support
                </h3>
                <p style={{ fontSize: 13.5, color: '#40493d', margin: 0, lineHeight: 1.5 }}>
                  Dedicated account managers for seamless operations.
                </p>
              </div>
            </div>
          </div>
          <div
            style={{
              position: 'relative',
              borderRadius: 24,
              overflow: 'hidden',
              aspectRatio: '5/4',
              border: '1px solid #e3e2e2',
            }}
          >
            <img
              src={CORPORATE_IMAGE}
              alt="Corporate executive travel"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 20,
                left: 20,
                background: 'rgba(255,255,255,0.92)',
                backdropFilter: 'blur(6px)',
                padding: '18px 20px',
                borderRadius: 16,
                border: '1px solid rgba(20,92,48,0.15)',
                maxWidth: 220,
              }}
            >
              <p style={{ fontWeight: 800, fontSize: 26, color: '#145C30', margin: 0 }}>98%</p>
              <p style={{ fontSize: 13, color: '#40493d', margin: '4px 0 0' }}>
                On-time arrival rate for corporate clients last quarter.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Live availability */}
      <section style={{ padding: 'clamp(48px, 8vw, 96px) clamp(16px, 4vw, 40px)', background: '#f5f3f3' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 'clamp(32px, 5vw, 48px)' }}>
            <h2
              style={{
                fontWeight: 800,
                fontSize: 'clamp(26px, 3.5vw, 36px)',
                letterSpacing: '-0.02em',
                margin: '0 0 10px',
                color: '#1b1c1c',
              }}
            >
              Live Availability
            </h2>
            <p style={{ fontSize: 16, color: '#5f5e5e', margin: 0 }}>
              Real-time driver tracking across major hubs including Nairobi, Mombasa, and Kisumu.
            </p>
          </div>
          <div
            style={{
              position: 'relative',
              background: '#ffffff',
              borderRadius: 28,
              border: '1px solid #e3e2e2',
              boxShadow: '0 20px 50px -20px rgba(0,0,0,0.15)',
              overflow: 'hidden',
              minHeight: 'clamp(360px, 50vw, 520px)',
            }}
          >
            <FleetMap />

            <div
              style={{
                position: 'absolute',
                zIndex: 1000,
                bottom: 'clamp(16px,3vw,32px)',
                right: 'clamp(16px,3vw,32px)',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                maxWidth: 280,
              }}
            >
              <div
                style={{
                  background: 'rgba(255,255,255,0.96)',
                  backdropFilter: 'blur(8px)',
                  padding: 20,
                  borderRadius: 16,
                  boxShadow: '0 12px 30px rgba(0,0,0,0.12)',
                  border: '1px solid #e3e2e2',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 14,
                  }}
                >
                  <h4 style={{ margin: 0, fontWeight: 700, fontSize: 15, color: '#145C30' }}>Active Fleet</h4>
                  <span style={{ position: 'relative', display: 'inline-flex', width: 10, height: 10 }}>
                    <span
                      style={{
                        position: 'absolute',
                        inset: 0,
                        borderRadius: '50%',
                        background: '#145C30',
                        animation: 'pulseSoft 2.5s infinite ease-in-out',
                      }}
                    />
                    <span
                      style={{ position: 'relative', width: 10, height: 10, borderRadius: '50%', background: '#145C30' }}
                    />
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#40493d' }}>Safari Basic</span>
                    <span style={{ fontWeight: 700, color: '#1b1c1c' }}>142</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#40493d' }}>Safari Executive</span>
                    <span style={{ fontWeight: 700, color: '#1b1c1c' }}>86</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#40493d' }}>Safari Van (Group)</span>
                    <span style={{ fontWeight: 700, color: '#1b1c1c' }}>24</span>
                  </div>
                </div>
              </div>
              <div
                style={{
                  background: '#145C30',
                  color: '#ffffff',
                  padding: '14px 18px',
                  borderRadius: 16,
                  boxShadow: '0 12px 30px rgba(20,92,48,0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <span className="msi" style={{ fontSize: 24 }}>
                  timer
                </span>
                <div>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 10,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      opacity: 0.8,
                    }}
                  >
                    Average Pickup
                  </p>
                  <p style={{ margin: '2px 0 0', fontWeight: 700, fontSize: 17 }}>5.2 Minutes</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        style={{
          background: '#ffffff',
          borderTop: '1px solid #e3e2e2',
          padding: 'clamp(48px, 8vw, 80px) clamp(16px, 4vw, 40px)',
        }}
      >
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <h2
            style={{
              fontWeight: 800,
              fontSize: 'clamp(24px, 3.5vw, 34px)',
              textAlign: 'center',
              margin: '0 0 clamp(32px, 5vw, 48px)',
              letterSpacing: '-0.02em',
              color: '#1b1c1c',
            }}
          >
            How it Works
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 28 }}>
            {STEPS.map((step) => (
              <div key={step.num} style={{ textAlign: 'center', padding: 8 }}>
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 14,
                    background: '#e6efe8',
                    color: '#145C30',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 16px',
                    fontWeight: 800,
                    fontSize: 20,
                  }}
                >
                  {step.num}
                </div>
                <h4 style={{ fontWeight: 700, fontSize: 17, margin: '0 0 8px', color: '#1b1c1c' }}>{step.title}</h4>
                <p style={{ fontSize: 14.5, lineHeight: 1.6, color: '#5f5e5e', margin: 0 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: '#161615', color: '#d8d8d6', padding: 'clamp(48px, 7vw, 72px) clamp(16px, 4vw, 40px) 32px' }}>
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 40,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <img
              src="/logo-full.png?v=3"
              alt="JogiCabs — Safe Rides. Every Time."
              style={{ height: 64, width: 'auto', display: 'block', borderRadius: 10, alignSelf: 'flex-start' }}
            />
            <p style={{ fontSize: 13.5, color: 'rgba(216,216,214,0.65)', lineHeight: 1.6, margin: 0 }}>
              Elevating Kenyan transport with modern technology and local pride. Dependable, premium, and safe
              journeys for everyone.
            </p>
            <button
              onClick={handleShare}
              aria-label="Share JogiCabs"
              title={shareCopied ? 'Link copied!' : 'Share'}
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.1)',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span className="msi" style={{ fontSize: 16, color: shareCopied ? '#e0b968' : '#d8d8d6' }}>
                {shareCopied ? 'check' : 'share'}
              </span>
            </button>
          </div>
          <div>
            <h5 style={{ color: '#e0b968', fontWeight: 700, fontSize: 13, margin: '0 0 16px' }}>Quick Links</h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13.5 }}>
              {[
                { label: 'Book a Ride', to: '/' },
                { label: 'Airport Transfers', to: '/info/airport-transfers' },
                { label: 'Inter-City Travel', to: '/info/inter-city-travel' },
                { label: 'Pricing', to: '/info/pricing' },
              ].map((link) => (
                <Link key={link.to} to={link.to} style={{ color: 'rgba(216,216,214,0.65)', textDecoration: 'none' }}>
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h5 style={{ color: '#e0b968', fontWeight: 700, fontSize: 13, margin: '0 0 16px' }}>Business</h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13.5 }}>
              {[
                { label: 'Safari Business', to: '/info/safari-business' },
                { label: 'Driver Partners', to: '/info/driver-partners' },
                { label: 'Fleet Management', to: '/info/fleet-management' },
                { label: 'Corporate API', to: '/info/corporate-api' },
              ].map((link) => (
                <Link key={link.to} to={link.to} style={{ color: 'rgba(216,216,214,0.65)', textDecoration: 'none' }}>
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h5 style={{ color: '#e0b968', fontWeight: 700, fontSize: 13, margin: '0 0 16px' }}>Contact</h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13.5, color: 'rgba(216,216,214,0.65)' }}>
              <span>+254721333888</span>
              <span>jogisafaris@gmail.com</span>
              <span>Westlands, Nairobi, Kenya</span>
            </div>
          </div>
        </div>
        <div
          style={{
            maxWidth: 1200,
            margin: '32px auto 0',
            paddingTop: 24,
            borderTop: '1px solid rgba(255,255,255,0.1)',
            textAlign: 'center',
            fontSize: 12.5,
            color: 'rgba(216,216,214,0.5)',
          }}
        >
          © 2026 JogiCabs. All rights reserved.
        </div>
      </footer>
    </div>
  )
}
