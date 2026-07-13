import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import Header from '../components/Header'
import { useAuth } from '../context/AuthContext'
import { api, ApiError, type Trip } from '../lib/api'
import { formatDate, formatDateTime, formatKES } from '../lib/format'
import { TRIP_STATUS_META } from '../lib/tripStatus'

export default function TripsPage() {
  const { auth } = useAuth()
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming')
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const activeBg = '#145C30'
  const activeColor = '#ffffff'
  const inactiveColor = '#5f5e5e'

  useEffect(() => {
    if (!auth) return
    let cancelled = false
    setLoading(true)
    setError(null)
    api
      .trips(auth.user.id, tab, auth.token)
      .then(({ trips }) => {
        if (!cancelled) setTrips(trips)
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Could not load your trips.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [auth, tab])

  if (!auth) return <Navigate to="/auth" replace />

  return (
    <div style={{ minHeight: '100vh', background: '#fbf9f9', color: '#1b1c1c' }}>
      <Header />

      <div
        style={{
          maxWidth: 880,
          margin: '0 auto',
          padding: 'clamp(24px, 4vw, 40px) clamp(16px, 4vw, 40px) 80px',
        }}
      >
        <h1
          style={{
            fontWeight: 800,
            fontSize: 'clamp(24px, 3.2vw, 30px)',
            letterSpacing: '-0.02em',
            margin: '0 0 20px',
            color: '#1b1c1c',
          }}
        >
          My Trips
        </h1>

        <div
          style={{
            display: 'flex',
            background: '#f5f3f3',
            borderRadius: 10,
            padding: 4,
            marginBottom: 24,
            width: 'fit-content',
          }}
        >
          <button
            onClick={() => setTab('upcoming')}
            style={{
              padding: '10px 20px',
              borderRadius: 8,
              border: 'none',
              fontWeight: 700,
              fontSize: 12.5,
              letterSpacing: '0.03em',
              cursor: 'pointer',
              fontFamily: "'Inter', sans-serif",
              background: tab === 'upcoming' ? activeBg : 'transparent',
              color: tab === 'upcoming' ? activeColor : inactiveColor,
            }}
          >
            Upcoming
          </button>
          <button
            onClick={() => setTab('past')}
            style={{
              padding: '10px 20px',
              borderRadius: 8,
              border: 'none',
              fontWeight: 700,
              fontSize: 12.5,
              letterSpacing: '0.03em',
              cursor: 'pointer',
              fontFamily: "'Inter', sans-serif",
              background: tab === 'past' ? activeBg : 'transparent',
              color: tab === 'past' ? activeColor : inactiveColor,
            }}
          >
            Past
          </button>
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
              marginBottom: 16,
            }}
          >
            {error}
          </div>
        )}

        {loading && <div style={{ color: '#5f5e5e', fontSize: 14 }}>Loading…</div>}

        {!loading && tab === 'upcoming' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {trips.map((trip) => {
              const meta = TRIP_STATUS_META[trip.status]
              const driverInfo = trip.driver
                ? `Driver: ${trip.driver.name} · ${trip.driver.vehicle}`
                : 'Driver assignment pending'
              return (
                <div
                  key={trip.id}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #e3e2e2',
                    borderRadius: 16,
                    padding: '20px 22px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 14,
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '5px 12px',
                        borderRadius: 9999,
                        background: meta.bg,
                        color: meta.color,
                        fontSize: 10.5,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                      }}
                    >
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: meta.color }} />
                      {meta.label}
                    </span>
                    <span style={{ fontSize: 12.5, color: '#5f5e5e' }}>
                      Pickup: {trip.pickupAt ? formatDateTime(trip.pickupAt) : formatDateTime(trip.quotedAt ?? trip.requestedAt)}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 2 }}>
                      <span className="msi" style={{ color: '#145C30', fontSize: 18 }}>
                        my_location
                      </span>
                      <div style={{ width: 2, flex: 1, background: '#bfcaba', minHeight: 24, margin: '3px 0' }} />
                      <span className="msi" style={{ color: '#ba1a1a', fontSize: 18 }}>
                        location_on
                      </span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
                      <div style={{ fontSize: 14.5, fontWeight: 600, color: '#1b1c1c' }}>{trip.pickup}</div>
                      <div style={{ fontSize: 14.5, fontWeight: 600, color: '#1b1c1c' }}>{trip.dropoff}</div>
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: 14,
                      borderTop: '1px solid #f0f0ef',
                      flexWrap: 'wrap',
                      gap: 10,
                    }}
                  >
                    <div style={{ fontSize: 13, color: '#5f5e5e' }}>{driverInfo}</div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: '#1b1c1c' }}>{formatKES(trip.fare)}</div>
                  </div>
                </div>
              )
            })}
            {trips.length === 0 && (
              <div style={{ textAlign: 'center', padding: '48px 20px', color: '#707a6c' }}>
                <span className="msi" style={{ fontSize: 40, color: '#bfcaba' }}>
                  event_available
                </span>
                <p style={{ fontSize: 14.5, margin: '12px 0 0' }}>
                  No upcoming trips.{' '}
                  <Link to="/" style={{ color: '#145C30', fontWeight: 700, textDecoration: 'none' }}>
                    Request a quote
                  </Link>{' '}
                  to book one.
                </p>
              </div>
            )}
          </div>
        )}

        {!loading && tab === 'past' && (
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #e3e2e2',
              borderRadius: 16,
              overflow: 'hidden',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
            }}
          >
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 560 }}>
                <thead>
                  <tr style={{ background: '#efeded' }}>
                    {['Route', 'Date', 'Fare', 'Rating'].map((h) => (
                      <th
                        key={h}
                        style={{
                          textAlign: 'left',
                          padding: '14px 20px',
                          fontSize: 11,
                          fontWeight: 700,
                          color: '#5f5e5e',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {trips.map((trip) => (
                    <tr key={trip.id} style={{ borderTop: '1px solid #e3e2e2' }}>
                      <td style={{ padding: '16px 20px', fontSize: 13.5, color: '#1b1c1c', fontWeight: 600 }}>
                        {trip.pickup} → {trip.dropoff}
                      </td>
                      <td style={{ padding: '16px 20px', fontSize: 13, color: '#5f5e5e', whiteSpace: 'nowrap' }}>
                        {formatDate(trip.completedAt ?? trip.requestedAt)}
                      </td>
                      <td
                        style={{
                          padding: '16px 20px',
                          fontSize: 14,
                          fontWeight: 700,
                          color: '#1b1c1c',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {formatKES(trip.fare)}
                      </td>
                      <td style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: 13,
                            fontWeight: 700,
                            color: '#7a5c1a',
                          }}
                        >
                          <span className="msi" style={{ fontSize: 15, fontVariationSettings: "'FILL' 1" }}>
                            star
                          </span>
                          {trip.rating?.toFixed(1) ?? '—'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
