import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api, ApiError, type Driver, type Trip, type TripStatus } from '../lib/api'
import { formatDate, formatDateTime, formatKES, initialsOf } from '../lib/format'
import { TRIP_STATUS_META } from '../lib/tripStatus'

const ADVANCE_LABEL: Partial<Record<TripStatus, string>> = {
  ACCEPTED: 'Start Pickup',
  PICKING_UP: 'Mark En Route',
  EN_ROUTE: 'Mark Arriving',
  ARRIVING: 'Complete Trip',
}

export default function DriverDashboardPage() {
  const { auth, logout } = useAuth()
  const navigate = useNavigate()

  const [profile, setProfile] = useState<Driver | null>(null)
  const [activeTrips, setActiveTrips] = useState<Trip[]>([])
  const [historyTrips, setHistoryTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statusUpdating, setStatusUpdating] = useState(false)
  const [advancingTripId, setAdvancingTripId] = useState<string | null>(null)
  const [advanceError, setAdvanceError] = useState<string | null>(null)

  useEffect(() => {
    if (!auth || auth.user.role !== 'DRIVER') return
    let cancelled = false
    setLoading(true)
    setError(null)
    Promise.all([api.getMyDriverProfile(auth.token), api.myDriverTrips('active', auth.token), api.myDriverTrips('history', auth.token)])
      .then(([profileRes, activeRes, historyRes]) => {
        if (cancelled) return
        setProfile(profileRes.driver)
        setActiveTrips(activeRes.trips)
        setHistoryTrips(historyRes.trips)
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Could not load your dashboard.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [auth])

  if (!auth) return <Navigate to="/auth" replace />
  if (auth.user.role !== 'DRIVER') return <Navigate to="/" replace />

  const token = auth.token

  const toggleStatus = async () => {
    if (!profile) return
    setStatusUpdating(true)
    try {
      const nextStatus = profile.status === 'ONLINE' ? 'OFFLINE' : 'ONLINE'
      const { driver } = await api.updateMyDriverStatus(nextStatus, token)
      setProfile(driver)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update your status.')
    } finally {
      setStatusUpdating(false)
    }
  }

  const advanceTrip = async (tripId: string) => {
    setAdvancingTripId(tripId)
    setAdvanceError(null)
    try {
      const { trip } = await api.advanceMyTrip(tripId, token)
      if (trip.status === 'COMPLETED' || trip.status === 'CANCELLED') {
        setActiveTrips((prev) => prev.filter((t) => t.id !== tripId))
        setHistoryTrips((prev) => [trip, ...prev])
      } else {
        setActiveTrips((prev) => prev.map((t) => (t.id === tripId ? trip : t)))
      }
    } catch (err) {
      setAdvanceError(err instanceof ApiError ? err.message : 'Could not advance this trip.')
    } finally {
      setAdvancingTripId(null)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/auth?portal=driver')
  }

  return (
    <div style={{ minHeight: '100vh', background: '#fbf9f9', color: '#1b1c1c' }}>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          background: '#fbf9f9',
          borderBottom: '1px solid #e3e2e2',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 clamp(16px, 4vw, 40px)',
          height: 64,
          gap: 16,
        }}
      >
        <img src="/logo-mark.png?v=3" alt="JogiCabs" style={{ height: 36, width: 'auto', display: 'block', borderRadius: 8 }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {profile && (
            <button
              onClick={toggleStatus}
              disabled={statusUpdating}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                background: profile.status === 'ONLINE' ? '#e6efe8' : '#e3e2e2',
                color: profile.status === 'ONLINE' ? '#145C30' : '#5f5e5e',
                border: 'none',
                padding: '8px 16px',
                borderRadius: 9999,
                fontSize: 12.5,
                fontWeight: 700,
                cursor: statusUpdating ? 'default' : 'pointer',
                opacity: statusUpdating ? 0.7 : 1,
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: profile.status === 'ONLINE' ? '#145C30' : '#5f5e5e' }} />
              {profile.status === 'ONLINE' ? 'Online' : 'Offline'}
            </button>
          )}
          <span style={{ fontSize: 13.5, fontWeight: 600, color: '#1b1c1c' }}>{auth.user.name}</span>
          <button
            onClick={handleLogout}
            style={{ background: 'none', border: 'none', color: '#5f5e5e', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
          >
            Log Out
          </button>
        </div>
      </header>

      <div style={{ maxWidth: 880, margin: '0 auto', padding: 'clamp(24px, 4vw, 40px) clamp(16px, 4vw, 40px) 80px' }}>
        <h1 style={{ fontWeight: 800, fontSize: 'clamp(24px, 3.2vw, 30px)', letterSpacing: '-0.02em', margin: '0 0 20px', color: '#1b1c1c' }}>
          Driver Dashboard
        </h1>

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

        {!loading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            {/* Active trip */}
            <section>
              <h2 style={{ fontWeight: 700, fontSize: 17, margin: '0 0 14px', color: '#1b1c1c' }}>Active Trip</h2>
              {advanceError && (
                <div
                  style={{
                    background: '#ffdad6',
                    border: '1px solid #ba1a1a33',
                    color: '#93000a',
                    fontSize: 13.5,
                    fontWeight: 600,
                    padding: '10px 14px',
                    borderRadius: 10,
                    marginBottom: 14,
                  }}
                >
                  {advanceError}
                </div>
              )}
              {activeTrips.length === 0 && (
                <div style={{ textAlign: 'center', padding: '48px 20px', color: '#707a6c', background: '#ffffff', border: '1px solid #e3e2e2', borderRadius: 16 }}>
                  <span className="msi" style={{ fontSize: 40, color: '#bfcaba' }}>
                    local_taxi
                  </span>
                  <p style={{ fontSize: 14.5, margin: '12px 0 0' }}>No trip assigned yet.</p>
                </div>
              )}
              {activeTrips.map((trip) => {
                const meta = TRIP_STATUS_META[trip.status]
                const advanceLabel = ADVANCE_LABEL[trip.status]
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
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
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
                      <div style={{ fontSize: 13, color: '#5f5e5e' }}>{trip.passengerName} · {trip.passengerPhone}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <div style={{ fontWeight: 700, fontSize: 15, color: '#1b1c1c' }}>{formatKES(trip.fare)}</div>
                        {advanceLabel && (
                          <button
                            onClick={() => advanceTrip(trip.id)}
                            disabled={advancingTripId === trip.id}
                            style={{
                              padding: '10px 18px',
                              borderRadius: 9999,
                              border: 'none',
                              background: '#145C30',
                              color: '#ffffff',
                              fontWeight: 700,
                              fontSize: 12.5,
                              cursor: advancingTripId === trip.id ? 'default' : 'pointer',
                              opacity: advancingTripId === trip.id ? 0.7 : 1,
                            }}
                          >
                            {advancingTripId === trip.id ? 'Please wait…' : advanceLabel}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </section>

            {/* Profile / vehicle */}
            {profile && (
              <section>
                <h2 style={{ fontWeight: 700, fontSize: 17, margin: '0 0 14px', color: '#1b1c1c' }}>My Profile</h2>
                <div
                  style={{
                    background: '#ffffff',
                    border: '1px solid #e3e2e2',
                    borderRadius: 16,
                    padding: 22,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                  }}
                >
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: '50%',
                      background: '#1f5c34',
                      color: '#dcefe0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 18,
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {initialsOf(profile.name)}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px 24px', flex: 1 }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#5f5e5e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Name</div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#1b1c1c', marginTop: 2 }}>{profile.name}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#5f5e5e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Phone</div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#1b1c1c', marginTop: 2 }}>{profile.phone}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#5f5e5e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#1b1c1c', marginTop: 2 }}>{profile.email ?? '—'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#5f5e5e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>License</div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#1b1c1c', marginTop: 2 }}>{profile.license ?? '—'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#5f5e5e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Vehicle</div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#1b1c1c', marginTop: 2 }}>{profile.vehicle}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#5f5e5e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Plate</div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#1b1c1c', marginTop: 2 }}>{profile.plate}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#5f5e5e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Rating</div>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 14, fontWeight: 700, color: '#7a5c1a', marginTop: 2 }}>
                        <span className="msi" style={{ fontSize: 15, fontVariationSettings: "'FILL' 1" }}>
                          star
                        </span>
                        {profile.rating?.toFixed(1) ?? '—'}
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Trip history */}
            <section>
              <h2 style={{ fontWeight: 700, fontSize: 17, margin: '0 0 14px', color: '#1b1c1c' }}>Trip History</h2>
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
                      {historyTrips.map((trip) => (
                        <tr key={trip.id} style={{ borderTop: '1px solid #e3e2e2' }}>
                          <td style={{ padding: '16px 20px', fontSize: 13.5, color: '#1b1c1c', fontWeight: 600 }}>
                            {trip.pickup} → {trip.dropoff}
                          </td>
                          <td style={{ padding: '16px 20px', fontSize: 13, color: '#5f5e5e', whiteSpace: 'nowrap' }}>
                            {formatDate(trip.completedAt ?? trip.requestedAt)}
                          </td>
                          <td style={{ padding: '16px 20px', fontSize: 14, fontWeight: 700, color: '#1b1c1c', whiteSpace: 'nowrap' }}>
                            {formatKES(trip.fare)}
                          </td>
                          <td style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 700, color: '#7a5c1a' }}>
                              <span className="msi" style={{ fontSize: 15, fontVariationSettings: "'FILL' 1" }}>
                                star
                              </span>
                              {trip.rating?.toFixed(1) ?? '—'}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {historyTrips.length === 0 && (
                        <tr>
                          <td colSpan={4} style={{ padding: '32px 20px', textAlign: 'center', color: '#707a6c', fontSize: 14 }}>
                            No completed trips yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  )
}
