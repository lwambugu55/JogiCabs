import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import RouteMap from '../components/RouteMap'
import { useAuth } from '../context/AuthContext'
import { api, ApiError, type AdminUser, type Driver, type Trip } from '../lib/api'
import { formatDate, formatDateTime, formatKES, initialsOf, timeAgo } from '../lib/format'
import { TRIP_STATUS_META } from '../lib/tripStatus'

type NavKey = 'dashboard' | 'quotation' | 'active-trips' | 'completed-rides' | 'drivers' | 'users' | 'settings'

const NAV_DEFS: { key: NavKey; label: string; icon: string; divider?: boolean }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { key: 'quotation', label: 'Quotation', icon: 'pending_actions' },
  { key: 'active-trips', label: 'Active Trips', icon: 'local_taxi' },
  { key: 'completed-rides', label: 'Completed Rides', icon: 'history' },
  { key: 'drivers', label: 'Drivers', icon: 'person' },
  { key: 'users', label: 'Users', icon: 'group' },
  { key: 'settings', label: 'Settings', icon: 'settings', divider: true },
]

const TITLES: Record<NavKey, string> = {
  dashboard: 'Dispatcher Dashboard',
  quotation: 'Pending Requests',
  'active-trips': 'Active Trips',
  'completed-rides': 'Completed Rides',
  drivers: 'Drivers',
  users: 'Registered Users',
  settings: 'Settings',
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '13px 14px',
  borderRadius: 10,
  border: '1px solid #e3e2e2',
  fontSize: 14.5,
  fontFamily: "'Inter', sans-serif",
  background: '#f5f3f3',
  color: '#1b1c1c',
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 11,
  fontWeight: 700,
  color: '#40493d',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  marginBottom: 8,
}

const thStyle: React.CSSProperties = {
  textAlign: 'left',
  padding: '14px 24px',
  fontSize: 11,
  fontWeight: 700,
  color: '#5f5e5e',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
}

const errorBannerStyle: React.CSSProperties = {
  background: '#ffdad6',
  border: '1px solid #ba1a1a33',
  color: '#93000a',
  fontSize: 13.5,
  fontWeight: 600,
  padding: '10px 14px',
  borderRadius: 10,
  margin: '0 0 16px',
}

function shortId(id: string) {
  return `#${id.slice(-6).toUpperCase()}`
}

export default function AdminDashboardPage() {
  const { auth, logout } = useAuth()
  const navigate = useNavigate()

  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 900)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeNav, setActiveNav] = useState<NavKey>('dashboard')

  const [requests, setRequests] = useState<Trip[]>([])
  const [activeTrips, setActiveTrips] = useState<Trip[]>([])
  const [completedTrips, setCompletedTrips] = useState<Trip[]>([])
  const [driversList, setDriversList] = useState<Driver[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [activeRequest, setActiveRequest] = useState<Trip | null>(null)
  const [baseFare, setBaseFare] = useState('')
  const [distanceCharge, setDistanceCharge] = useState('')
  const [waitingCharge, setWaitingCharge] = useState('')
  const [extraCharges, setExtraCharges] = useState('')
  const [discount, setDiscount] = useState('')
  const [quoteValidUntil, setQuoteValidUntil] = useState('')
  const [quoteTerms, setQuoteTerms] = useState('')
  const [notes, setNotes] = useState('')
  const [quoteError, setQuoteError] = useState<string | null>(null)
  const [quoteSubmitting, setQuoteSubmitting] = useState(false)

  const [editingRequest, setEditingRequest] = useState(false)
  const [editPassengerName, setEditPassengerName] = useState('')
  const [editPassengerPhone, setEditPassengerPhone] = useState('')
  const [editPassengerEmail, setEditPassengerEmail] = useState('')
  const [editPickup, setEditPickup] = useState('')
  const [editDropoff, setEditDropoff] = useState('')
  const [editPickupAt, setEditPickupAt] = useState('')
  const [editError, setEditError] = useState<string | null>(null)
  const [editSubmitting, setEditSubmitting] = useState(false)

  const [deleteRequestModalOpen, setDeleteRequestModalOpen] = useState(false)
  const [deletingRequest, setDeletingRequest] = useState(false)
  const [deleteRequestError, setDeleteRequestError] = useState<string | null>(null)

  const [driverDrawerOpen, setDriverDrawerOpen] = useState(false)
  const [newDriverName, setNewDriverName] = useState('')
  const [newDriverPhone, setNewDriverPhone] = useState('')
  const [newDriverEmail, setNewDriverEmail] = useState('')
  const [newDriverLicense, setNewDriverLicense] = useState('')
  const [newDriverVehicle, setNewDriverVehicle] = useState('')
  const [newDriverPlate, setNewDriverPlate] = useState('')
  const [driverError, setDriverError] = useState<string | null>(null)
  const [driverSubmitting, setDriverSubmitting] = useState(false)

  const [resendingDriverId, setResendingDriverId] = useState<string | null>(null)
  const [resendMessage, setResendMessage] = useState<string | null>(null)

  const [usersList, setUsersList] = useState<AdminUser[]>([])
  const [userActionId, setUserActionId] = useState<string | null>(null)
  const [userActionMessage, setUserActionMessage] = useState<string | null>(null)

  const [assigningTripId, setAssigningTripId] = useState<string | null>(null)
  const [assignError, setAssignError] = useState<string | null>(null)

  const [companyName, setCompanyName] = useState('')
  const [supportPhone, setSupportPhone] = useState('')
  const [supportEmail, setSupportEmail] = useState('')
  const [notifSms, setNotifSms] = useState(true)
  const [notifEmail, setNotifEmail] = useState(true)
  const [notifPush, setNotifPush] = useState(false)
  const [showSaved, setShowSaved] = useState(false)
  const [settingsError, setSettingsError] = useState<string | null>(null)
  const savedTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 900)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => () => clearTimeout(savedTimer.current), [])

  useEffect(() => {
    if (!auth || auth.user.role !== 'ADMIN') return
    let cancelled = false
    setLoadingData(true)
    setLoadError(null)
    Promise.all([
      api.adminRequests(auth.token),
      api.adminActiveTrips(auth.token),
      api.adminCompletedTrips(auth.token),
      api.drivers(),
      api.getBusinessSettings(auth.token),
      api.adminUsers(auth.token),
    ])
      .then(([reqRes, activeRes, completedRes, driversRes, settingsRes, usersRes]) => {
        if (cancelled) return
        setRequests(reqRes.requests)
        setActiveTrips(activeRes.trips)
        setCompletedTrips(completedRes.trips)
        setDriversList(driversRes.drivers)
        setUsersList(usersRes.users)
        setCompanyName(settingsRes.settings.companyName)
        setSupportPhone(settingsRes.settings.supportPhone)
        setSupportEmail(settingsRes.settings.supportEmail)
        setNotifSms(settingsRes.settings.notifSms)
        setNotifEmail(settingsRes.settings.notifEmail)
        setNotifPush(settingsRes.settings.notifPush)
      })
      .catch((err) => {
        if (!cancelled) setLoadError(err instanceof ApiError ? err.message : 'Could not load dashboard data.')
      })
      .finally(() => {
        if (!cancelled) setLoadingData(false)
      })
    return () => {
      cancelled = true
    }
  }, [auth])

  if (!auth || auth.user.role !== 'ADMIN') return <Navigate to="/auth" replace />

  const token = auth.token

  const goTo = (key: NavKey) => setActiveNav(key)
  const goToMobile = (key: NavKey) => {
    setActiveNav(key)
    setSidebarOpen(false)
  }
  const stopClick = (e: React.MouseEvent) => e.stopPropagation()

  const handleLogout = () => {
    logout()
    navigate('/auth')
  }

  const openDrawer = (trip: Trip) => {
    setDrawerOpen(true)
    setActiveRequest(trip)
    setBaseFare('')
    setDistanceCharge('')
    setWaitingCharge('')
    setExtraCharges('')
    setDiscount('')
    setQuoteValidUntil('')
    setQuoteTerms('')
    setNotes('')
    setQuoteError(null)
    setEditingRequest(false)
    setEditError(null)
    setDeleteRequestError(null)
  }
  const closeDrawer = () => setDrawerOpen(false)

  const computedTotal =
    (Number(baseFare) || 0) + (Number(distanceCharge) || 0) + (Number(waitingCharge) || 0) + (Number(extraCharges) || 0) - (Number(discount) || 0)

  const sendQuote = async () => {
    if (!activeRequest) return
    if (!baseFare || Number(baseFare) <= 0) {
      setQuoteError('Enter a valid base fare.')
      return
    }
    if (computedTotal <= 0) {
      setQuoteError('The total fare must be a positive amount.')
      return
    }
    setQuoteError(null)
    setQuoteSubmitting(true)
    try {
      const { trip } = await api.adminQuoteRequest(
        activeRequest.id,
        {
          baseFare: Number(baseFare),
          distanceCharge: Number(distanceCharge) || undefined,
          waitingCharge: Number(waitingCharge) || undefined,
          extraCharges: Number(extraCharges) || undefined,
          discount: Number(discount) || undefined,
          quoteValidUntil: quoteValidUntil ? new Date(quoteValidUntil).toISOString() : undefined,
          quoteTerms: quoteTerms || undefined,
          notes: notes || undefined,
        },
        token
      )
      setRequests((prev) => prev.filter((r) => r.id !== activeRequest.id))
      setActiveTrips((prev) => [trip, ...prev])
      setDrawerOpen(false)
    } catch (err) {
      setQuoteError(err instanceof ApiError ? err.message : 'Could not send the quote.')
    } finally {
      setQuoteSubmitting(false)
    }
  }

  const toDatetimeLocal = (iso: string) => {
    const date = new Date(iso)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
  }

  const startEditingRequest = () => {
    if (!activeRequest) return
    setEditPassengerName(activeRequest.passengerName)
    setEditPassengerPhone(activeRequest.passengerPhone)
    setEditPassengerEmail(activeRequest.passengerEmail ?? '')
    setEditPickup(activeRequest.pickup)
    setEditDropoff(activeRequest.dropoff)
    setEditPickupAt(activeRequest.pickupAt ? toDatetimeLocal(activeRequest.pickupAt) : '')
    setEditError(null)
    setEditingRequest(true)
  }
  const cancelEditingRequest = () => setEditingRequest(false)

  const saveRequestEdits = async () => {
    if (!activeRequest) return
    if (!editPassengerName.trim() || !editPassengerPhone.trim() || !editPickup.trim() || !editDropoff.trim()) {
      setEditError('Name, phone, pickup, and dropoff are required.')
      return
    }
    setEditError(null)
    setEditSubmitting(true)
    try {
      const { trip } = await api.adminUpdateRequest(
        activeRequest.id,
        {
          passengerName: editPassengerName,
          passengerPhone: editPassengerPhone,
          passengerEmail: editPassengerEmail || undefined,
          pickup: editPickup,
          dropoff: editDropoff,
          pickupAt: editPickupAt ? new Date(editPickupAt).toISOString() : undefined,
        },
        token
      )
      setActiveRequest(trip)
      setRequests((prev) => prev.map((r) => (r.id === trip.id ? trip : r)))
      setEditingRequest(false)
    } catch (err) {
      setEditError(err instanceof ApiError ? err.message : 'Could not save these changes.')
    } finally {
      setEditSubmitting(false)
    }
  }

  const confirmDeleteRequest = async () => {
    if (!activeRequest) return
    setDeletingRequest(true)
    setDeleteRequestError(null)
    try {
      await api.adminDeleteRequest(activeRequest.id, token)
      setRequests((prev) => prev.filter((r) => r.id !== activeRequest.id))
      setDeleteRequestModalOpen(false)
      setDrawerOpen(false)
    } catch (err) {
      setDeleteRequestError(err instanceof ApiError ? err.message : 'Could not delete this request.')
    } finally {
      setDeletingRequest(false)
    }
  }

  const openDriverDrawer = () => {
    setDriverDrawerOpen(true)
    setNewDriverName('')
    setNewDriverPhone('')
    setNewDriverEmail('')
    setNewDriverLicense('')
    setNewDriverVehicle('')
    setNewDriverPlate('')
    setDriverError(null)
  }
  const closeDriverDrawer = () => setDriverDrawerOpen(false)

  const assignDriver = async (tripId: string, driverId: string) => {
    if (!driverId) return
    setAssigningTripId(tripId)
    try {
      const { trip } = await api.assignDriverToTrip(tripId, driverId, token)
      setActiveTrips((prev) => prev.map((t) => (t.id === tripId ? trip : t)))
    } catch (err) {
      setAssignError(err instanceof ApiError ? err.message : 'Could not assign this driver.')
    } finally {
      setAssigningTripId(null)
    }
  }

  const addDriver = async () => {
    if (!newDriverName.trim() || !newDriverPhone.trim() || !newDriverEmail.trim()) {
      setDriverError('Name, phone number, and email are required.')
      return
    }
    setDriverError(null)
    setDriverSubmitting(true)
    try {
      const { driver, emailError } = await api.addDriver(
        {
          name: newDriverName,
          phone: `+254 ${newDriverPhone}`,
          email: newDriverEmail,
          license: newDriverLicense || undefined,
          vehicle: newDriverVehicle || undefined,
          plate: newDriverPlate || undefined,
        },
        token
      )
      setDriversList((prev) => [driver, ...prev])
      if (emailError) {
        setResendMessage(emailError)
      }
      setDriverDrawerOpen(false)
    } catch (err) {
      setDriverError(err instanceof ApiError ? err.message : 'Could not add this driver.')
    } finally {
      setDriverSubmitting(false)
    }
  }

  const resendInvite = async (driverId: string) => {
    setResendingDriverId(driverId)
    setResendMessage(null)
    try {
      const { driver } = await api.resendDriverInvite(driverId, token)
      setDriversList((prev) => prev.map((d) => (d.id === driverId ? driver : d)))
      setResendMessage(`Invite resent to ${driver.email}.`)
    } catch (err) {
      setResendMessage(err instanceof ApiError ? err.message : 'Could not resend the invite.')
    } finally {
      setResendingDriverId(null)
    }
  }

  const changeUserRole = async (userId: string, role: 'ADMIN' | 'PASSENGER') => {
    setUserActionId(userId)
    setUserActionMessage(null)
    try {
      const { user } = await api.updateUserRole(userId, role, token)
      setUsersList((prev) => prev.map((u) => (u.id === userId ? user : u)))
    } catch (err) {
      setUserActionMessage(err instanceof ApiError ? err.message : 'Could not update this user.')
    } finally {
      setUserActionId(null)
    }
  }

  const convertToDriver = async (userId: string) => {
    setUserActionId(userId)
    setUserActionMessage(null)
    try {
      const { driver, emailError } = await api.makeUserDriver(userId, token)
      setDriversList((prev) => [driver, ...prev])
      setUserActionMessage(emailError ?? `${driver.name} was invited to set up their driver account.`)
    } catch (err) {
      setUserActionMessage(err instanceof ApiError ? err.message : 'Could not make this user a driver.')
    } finally {
      setUserActionId(null)
    }
  }

  const saveSettings = async () => {
    setSettingsError(null)
    try {
      const { settings } = await api.updateBusinessSettings(
        { companyName, supportPhone, supportEmail, notifSms, notifEmail, notifPush },
        token
      )
      setCompanyName(settings.companyName)
      setSupportPhone(settings.supportPhone)
      setSupportEmail(settings.supportEmail)
      setNotifSms(settings.notifSms)
      setNotifEmail(settings.notifEmail)
      setNotifPush(settings.notifPush)
      setShowSaved(true)
      clearTimeout(savedTimer.current)
      savedTimer.current = setTimeout(() => setShowSaved(false), 2200)
    } catch (err) {
      setSettingsError(err instanceof ApiError ? err.message : 'Could not save settings.')
    }
  }

  const today = new Date().toDateString()
  const allTrips = [...requests, ...activeTrips, ...completedTrips]
  const newRequestsToday = allTrips.filter((t) => new Date(t.requestedAt).toDateString() === today).length

  const renderNav = (onClick: (key: NavKey) => void) => (
    <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, paddingRight: 16 }}>
      {NAV_DEFS.map((n) => {
        const active = activeNav === n.key
        return (
          <div key={n.key}>
            {n.divider && <div style={{ margin: '14px 24px', borderTop: '1px solid #e3e2e2' }} />}
            <div
              onClick={() => onClick(n.key)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 24px',
                background: active ? '#1f5c34' : 'transparent',
                color: active ? '#dcefe0' : '#40493d',
                fontWeight: active ? 700 : 500,
                fontSize: 14.5,
                borderRadius: '0 9999px 9999px 0',
                cursor: 'pointer',
              }}
            >
              <span className="msi" style={{ fontSize: 20 }}>
                {n.icon}
              </span>
              {n.label}
            </div>
          </div>
        )
      })}
    </nav>
  )

  const brandBlock = (
    <div style={{ padding: '0 24px 28px' }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', marginBottom: 28 }}>
        <img src="/logo-full.png?v=3" alt="JogiCabs" style={{ height: 52, width: 'auto', display: 'block', borderRadius: 8 }} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            background: '#1f5c34',
            color: '#dcefe0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: 13,
            flexShrink: 0,
          }}
        >
          {initialsOf(auth.user.name)}
        </div>
        <div>
          <div style={{ fontSize: 14.5, fontWeight: 700, color: '#1b1c1c' }}>Admin Panel</div>
          <div style={{ fontSize: 12.5, color: '#5f5e5e' }}>Dispatcher</div>
        </div>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: '#fbf9f9', color: '#1b1c1c', display: 'flex' }}>
      {/* Sidebar (desktop) */}
      {!isMobile && (
        <aside
          style={{
            width: 260,
            flexShrink: 0,
            background: '#f5f3f3',
            borderRight: '1px solid #e3e2e2',
            minHeight: '100vh',
            padding: '28px 0',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {brandBlock}
          {renderNav(goTo)}
        </aside>
      )}

      {/* Mobile overlay sidebar */}
      {isMobile && sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(20,24,22,0.5)', zIndex: 50, animation: 'fadeIn 0.2s ease' }}
        >
          <aside
            onClick={stopClick}
            style={{ width: 260, height: '100%', background: '#f5f3f3', padding: '28px 0', display: 'flex', flexDirection: 'column' }}
          >
            {brandBlock}
            {renderNav(goToMobile)}
          </aside>
        </div>
      )}

      {/* Main content */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        {/* Top bar */}
        <header
          style={{
            background: '#fbf9f9',
            borderBottom: '1px solid #e3e2e2',
            padding: '0 clamp(16px, 3vw, 32px)',
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            position: 'sticky',
            top: 0,
            zIndex: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {isMobile && (
              <button
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
                style={{ background: 'none', border: 'none', padding: 6, cursor: 'pointer', display: 'flex', color: '#5f5e5e' }}
              >
                <span className="msi" style={{ fontSize: 24 }}>
                  menu
                </span>
              </button>
            )}
            <h1 style={{ fontWeight: 700, fontSize: 'clamp(18px, 2.5vw, 20px)', margin: 0, color: '#145C30' }}>
              {TITLES[activeNav]}
            </h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={{ position: 'relative', display: 'flex', color: '#40493d' }}>
              <span className="msi" style={{ fontSize: 22 }}>
                notifications
              </span>
              {requests.length > 0 && (
                <span style={{ position: 'absolute', top: 0, right: 0, width: 8, height: 8, background: '#ba1a1a', borderRadius: '50%' }} />
              )}
            </div>
            <button
              onClick={handleLogout}
              style={{
                background: '#f5f3f3',
                border: 'none',
                padding: '8px 16px',
                borderRadius: 9999,
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                color: '#145C30',
                cursor: 'pointer',
                fontFamily: "'Inter', sans-serif",
              }}
            >
              Logout
            </button>
          </div>
        </header>

        {loadError && <div style={{ ...errorBannerStyle, margin: 'clamp(16px, 3vw, 32px) clamp(16px, 3vw, 32px) 0' }}>{loadError}</div>}
        {loadingData && <div style={{ padding: 'clamp(16px, 3vw, 32px)', color: '#5f5e5e', fontSize: 14 }}>Loading…</div>}

        {!loadingData && (
          <>
            {/* Dashboard overview */}
            {activeNav === 'dashboard' && (
              <div style={{ padding: 'clamp(16px, 3vw, 32px)', display: 'flex', flexDirection: 'column', gap: 24 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                  <div style={{ background: '#ffffff', border: '1px solid #e3e2e2', borderRadius: 16, padding: 22, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#5f5e5e' }}>
                        New Requests Today
                      </span>
                      <span className="msi" style={{ color: '#145C30', fontSize: 20 }}>
                        bolt
                      </span>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: 30, marginTop: 14, color: '#1b1c1c' }}>{newRequestsToday}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12.5, color: '#145C30', marginTop: 4, fontWeight: 600 }}>
                      <span className="msi" style={{ fontSize: 15 }}>
                        today
                      </span>
                      Since midnight
                    </div>
                  </div>
                  <div style={{ background: '#ffffff', border: '1px solid #e3e2e2', borderRadius: 16, padding: 22, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#5f5e5e' }}>
                        Pending Quotes
                      </span>
                      <span className="msi" style={{ color: '#7a5c1a', fontSize: 20 }}>
                        pending
                      </span>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: 30, marginTop: 14, color: '#1b1c1c' }}>
                      {String(requests.length).padStart(2, '0')}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12.5, color: '#7a5c1a', marginTop: 4, fontWeight: 600 }}>
                      <span className="msi" style={{ fontSize: 15 }}>
                        timer
                      </span>
                      Awaiting admin response
                    </div>
                  </div>
                  <div style={{ background: '#ffffff', border: '1px solid #e3e2e2', borderRadius: 16, padding: 22, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#5f5e5e' }}>
                        Active Rides
                      </span>
                      <span className="msi" style={{ color: '#145C30', fontSize: 20 }}>
                        directions_car
                      </span>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: 30, marginTop: 14, color: '#1b1c1c' }}>
                      {String(activeTrips.length).padStart(2, '0')}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12.5, color: '#145C30', marginTop: 4, fontWeight: 600 }}>
                      <span className="msi" style={{ fontSize: 15 }}>
                        check_circle
                      </span>
                      Real-time tracking enabled
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                  {[
                    { label: 'Quotation', desc: `${requests.length} pending requests`, icon: 'pending_actions', key: 'quotation' as NavKey },
                    { label: 'Active Trips', desc: `${activeTrips.length} rides in progress`, icon: 'local_taxi', key: 'active-trips' as NavKey },
                    { label: 'Drivers', desc: `${driversList.length} registered drivers`, icon: 'person', key: 'drivers' as NavKey },
                    { label: 'Settings', desc: 'Business & notifications', icon: 'settings', key: 'settings' as NavKey },
                  ].map((sc) => (
                    <div
                      key={sc.key}
                      onClick={() => goTo(sc.key)}
                      style={{
                        background: '#ffffff',
                        border: '1px solid #e3e2e2',
                        borderRadius: 16,
                        padding: 20,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 14,
                      }}
                    >
                      <div style={{ width: 40, height: 40, borderRadius: 10, background: '#e6efe8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <span className="msi" style={{ color: '#145C30', fontSize: 22 }}>
                          {sc.icon}
                        </span>
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14.5, color: '#1b1c1c' }}>{sc.label}</div>
                        <div style={{ fontSize: 12.5, color: '#5f5e5e' }}>{sc.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quotation */}
            {activeNav === 'quotation' && (
              <div style={{ padding: 'clamp(16px, 3vw, 32px)' }}>
                <div style={{ background: '#ffffff', border: '1px solid #e3e2e2', borderRadius: 16, overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                  <div style={{ padding: '16px 24px', borderBottom: '1px solid #e3e2e2', background: '#f5f3f3', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h2 style={{ margin: 0, fontWeight: 700, fontSize: 18, color: '#1b1c1c' }}>Pending Requests</h2>
                    <span className="msi" style={{ fontSize: 20, color: '#5f5e5e' }}>
                      search
                    </span>
                  </div>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 680 }}>
                      <thead>
                        <tr style={{ background: '#efeded' }}>
                          <th style={thStyle}>Request ID</th>
                          <th style={thStyle}>Passenger</th>
                          <th style={thStyle}>Route</th>
                          <th style={thStyle}>Pickup Time</th>
                          <th style={thStyle}>Status</th>
                          <th style={thStyle}>Elapsed</th>
                        </tr>
                      </thead>
                      <tbody>
                        {requests.map((r) => {
                          const routeLabel = [r.pickup, ...r.stops, r.dropoff].join(' → ')
                          const isActive = r.id === activeRequest?.id
                          const urgent = Date.now() - new Date(r.requestedAt).getTime() >= 15 * 60_000
                          return (
                            <tr
                              key={r.id}
                              onClick={() => openDrawer(r)}
                              style={{
                                borderTop: '1px solid #e3e2e2',
                                cursor: 'pointer',
                                background: isActive ? 'rgba(46,125,50,0.06)' : 'transparent',
                                borderLeft: isActive ? '4px solid #145C30' : '4px solid transparent',
                              }}
                            >
                              <td style={{ padding: '16px 24px', fontSize: 14, fontWeight: 700, color: '#1b1c1c', whiteSpace: 'nowrap' }}>{shortId(r.id)}</td>
                              <td style={{ padding: '16px 24px', whiteSpace: 'nowrap' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                  <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#e3e2e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#1b1c1c', flexShrink: 0 }}>
                                    {initialsOf(r.passengerName)}
                                  </div>
                                  <span style={{ fontSize: 14.5, fontWeight: 600, color: '#1b1c1c' }}>{r.passengerName}</span>
                                </div>
                              </td>
                              <td style={{ padding: '16px 24px', fontSize: 13.5, color: '#40493d' }}>{routeLabel}</td>
                              <td style={{ padding: '16px 24px', fontSize: 13.5, color: '#40493d', whiteSpace: 'nowrap' }}>
                                {r.pickupAt ? formatDateTime(r.pickupAt) : '—'}
                              </td>
                              <td style={{ padding: '16px 24px' }}>
                                <span
                                  style={{
                                    display: 'inline-block',
                                    padding: '5px 12px',
                                    borderRadius: 9999,
                                    background: urgent ? '#ffdeac' : '#e3e2e2',
                                    color: urgent ? '#604100' : '#40493d',
                                    fontSize: 10.5,
                                    fontWeight: 700,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.04em',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {urgent ? 'Urgent' : 'Standard'}
                                </span>
                              </td>
                              <td style={{ padding: '16px 24px', fontSize: 13.5, color: '#5f5e5e', whiteSpace: 'nowrap' }}>{timeAgo(r.requestedAt)}</td>
                            </tr>
                          )
                        })}
                        {requests.length === 0 && (
                          <tr>
                            <td colSpan={6} style={{ padding: '32px 24px', textAlign: 'center', color: '#707a6c', fontSize: 14 }}>
                              No pending requests.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Active trips */}
            {activeNav === 'active-trips' && (
              <div style={{ padding: 'clamp(16px, 3vw, 32px)' }}>
                <div style={{ background: '#ffffff', border: '1px solid #e3e2e2', borderRadius: 16, overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                  <div style={{ padding: '16px 24px', borderBottom: '1px solid #e3e2e2', background: '#f5f3f3' }}>
                    <h2 style={{ margin: 0, fontWeight: 700, fontSize: 18, color: '#1b1c1c' }}>Active Trips</h2>
                  </div>
                  {assignError && <div style={{ ...errorBannerStyle, margin: '16px 24px 0' }}>{assignError}</div>}
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 720 }}>
                      <thead>
                        <tr style={{ background: '#efeded' }}>
                          <th style={thStyle}>Trip ID</th>
                          <th style={thStyle}>Passenger</th>
                          <th style={thStyle}>Driver</th>
                          <th style={thStyle}>Route</th>
                          <th style={thStyle}>Pickup Time</th>
                          <th style={thStyle}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeTrips.map((trip) => {
                          const meta = TRIP_STATUS_META[trip.status]
                          const canAssign = trip.status === 'QUOTE_SENT' || trip.status === 'ACCEPTED'
                          return (
                            <tr key={trip.id} style={{ borderTop: '1px solid #e3e2e2' }}>
                              <td style={{ padding: '16px 24px', fontSize: 14, fontWeight: 700, color: '#1b1c1c', whiteSpace: 'nowrap' }}>{shortId(trip.id)}</td>
                              <td style={{ padding: '16px 24px', fontSize: 14, fontWeight: 600, color: '#1b1c1c', whiteSpace: 'nowrap' }}>{trip.passengerName}</td>
                              <td style={{ padding: '16px 24px', fontSize: 13.5, color: '#40493d', whiteSpace: 'nowrap' }}>
                                {canAssign ? (
                                  <select
                                    value={trip.driverId ?? ''}
                                    onChange={(e) => assignDriver(trip.id, e.target.value)}
                                    disabled={assigningTripId === trip.id}
                                    style={{
                                      padding: '6px 8px',
                                      borderRadius: 8,
                                      border: '1px solid #e3e2e2',
                                      fontSize: 13,
                                      fontFamily: "'Inter', sans-serif",
                                      background: '#ffffff',
                                      color: '#1b1c1c',
                                    }}
                                  >
                                    <option value="">Unassigned</option>
                                    {driversList.map((drv) => (
                                      <option key={drv.id} value={drv.id}>
                                        {drv.name}
                                        {drv.status !== 'ONLINE' ? ' (Offline)' : ''}
                                      </option>
                                    ))}
                                  </select>
                                ) : (
                                  trip.driver?.name ?? '—'
                                )}
                              </td>
                              <td style={{ padding: '16px 24px', fontSize: 13.5, color: '#40493d' }}>
                                {trip.pickup} → {trip.dropoff}
                              </td>
                              <td style={{ padding: '16px 24px', fontSize: 13.5, color: '#40493d', whiteSpace: 'nowrap' }}>
                                {trip.pickupAt ? formatDateTime(trip.pickupAt) : '—'}
                              </td>
                              <td style={{ padding: '16px 24px' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 9999, background: meta.bg, color: meta.color, fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>
                                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: meta.color }} />
                                  {meta.label}
                                </span>
                              </td>
                            </tr>
                          )
                        })}
                        {activeTrips.length === 0 && (
                          <tr>
                            <td colSpan={6} style={{ padding: '32px 24px', textAlign: 'center', color: '#707a6c', fontSize: 14 }}>
                              No active trips right now.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Completed rides */}
            {activeNav === 'completed-rides' && (
              <div style={{ padding: 'clamp(16px, 3vw, 32px)' }}>
                <div style={{ background: '#ffffff', border: '1px solid #e3e2e2', borderRadius: 16, overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                  <div style={{ padding: '16px 24px', borderBottom: '1px solid #e3e2e2', background: '#f5f3f3' }}>
                    <h2 style={{ margin: 0, fontWeight: 700, fontSize: 18, color: '#1b1c1c' }}>Completed Rides</h2>
                  </div>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 680 }}>
                      <thead>
                        <tr style={{ background: '#efeded' }}>
                          <th style={thStyle}>Ride ID</th>
                          <th style={thStyle}>Passenger</th>
                          <th style={thStyle}>Driver</th>
                          <th style={thStyle}>Date</th>
                          <th style={thStyle}>Fare</th>
                          <th style={thStyle}>Rating</th>
                        </tr>
                      </thead>
                      <tbody>
                        {completedTrips.map((ride) => (
                          <tr key={ride.id} style={{ borderTop: '1px solid #e3e2e2' }}>
                            <td style={{ padding: '16px 24px', fontSize: 14, fontWeight: 700, color: '#1b1c1c', whiteSpace: 'nowrap' }}>{shortId(ride.id)}</td>
                            <td style={{ padding: '16px 24px', fontSize: 14, fontWeight: 600, color: '#1b1c1c', whiteSpace: 'nowrap' }}>{ride.passengerName}</td>
                            <td style={{ padding: '16px 24px', fontSize: 13.5, color: '#40493d', whiteSpace: 'nowrap' }}>{ride.driver?.name ?? '—'}</td>
                            <td style={{ padding: '16px 24px', fontSize: 13.5, color: '#5f5e5e', whiteSpace: 'nowrap' }}>
                              {formatDate(ride.completedAt ?? ride.requestedAt)}
                            </td>
                            <td style={{ padding: '16px 24px', fontSize: 14, fontWeight: 700, color: '#1b1c1c', whiteSpace: 'nowrap' }}>{formatKES(ride.fare)}</td>
                            <td style={{ padding: '16px 24px', whiteSpace: 'nowrap' }}>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 700, color: '#7a5c1a' }}>
                                <span className="msi" style={{ fontSize: 15, fontVariationSettings: "'FILL' 1" }}>
                                  star
                                </span>
                                {ride.rating?.toFixed(1) ?? '—'}
                              </span>
                            </td>
                          </tr>
                        ))}
                        {completedTrips.length === 0 && (
                          <tr>
                            <td colSpan={6} style={{ padding: '32px 24px', textAlign: 'center', color: '#707a6c', fontSize: 14 }}>
                              No completed rides yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Drivers */}
            {activeNav === 'drivers' && (
              <div style={{ padding: 'clamp(16px, 3vw, 32px)' }}>
                <div style={{ background: '#ffffff', border: '1px solid #e3e2e2', borderRadius: 16, overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                  <div style={{ padding: '16px 24px', borderBottom: '1px solid #e3e2e2', background: '#f5f3f3', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h2 style={{ margin: 0, fontWeight: 700, fontSize: 18, color: '#1b1c1c' }}>Drivers</h2>
                    <button
                      onClick={openDriverDrawer}
                      style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#145C30', color: '#ffffff', border: 'none', padding: '9px 16px', borderRadius: 9999, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                    >
                      <span className="msi" style={{ fontSize: 16 }}>
                        add
                      </span>
                      Add Driver
                    </button>
                  </div>
                  {resendMessage && (
                    <div style={{ ...errorBannerStyle, background: '#f5f3f3', border: '1px solid #e3e2e2', color: '#40493d', margin: '16px 24px 0' }}>
                      {resendMessage}
                    </div>
                  )}
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 780 }}>
                      <thead>
                        <tr style={{ background: '#efeded' }}>
                          <th style={thStyle}>Driver</th>
                          <th style={thStyle}>Vehicle</th>
                          <th style={thStyle}>Plate</th>
                          <th style={thStyle}>Status</th>
                          <th style={thStyle}>Rating</th>
                          <th style={thStyle}>Access</th>
                        </tr>
                      </thead>
                      <tbody>
                        {driversList.map((drv) => {
                          const online = drv.status === 'ONLINE'
                          const access = !drv.email ? 'no-email' : drv.hasPassword ? 'active' : 'pending'
                          return (
                            <tr key={drv.id} style={{ borderTop: '1px solid #e3e2e2' }}>
                              <td style={{ padding: '16px 24px', whiteSpace: 'nowrap' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                  <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#1f5c34', color: '#dcefe0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
                                    {initialsOf(drv.name)}
                                  </div>
                                  <span style={{ fontSize: 14.5, fontWeight: 600, color: '#1b1c1c' }}>{drv.name}</span>
                                </div>
                              </td>
                              <td style={{ padding: '16px 24px', fontSize: 13.5, color: '#40493d', whiteSpace: 'nowrap' }}>{drv.vehicle}</td>
                              <td style={{ padding: '16px 24px', fontSize: 13.5, color: '#40493d', whiteSpace: 'nowrap' }}>{drv.plate}</td>
                              <td style={{ padding: '16px 24px' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 9999, background: online ? '#e6efe8' : '#e3e2e2', color: online ? '#145C30' : '#5f5e5e', fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>
                                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: online ? '#145C30' : '#5f5e5e' }} />
                                  {online ? 'Online' : 'Offline'}
                                </span>
                              </td>
                              <td style={{ padding: '16px 24px', whiteSpace: 'nowrap' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 700, color: '#7a5c1a' }}>
                                  <span className="msi" style={{ fontSize: 15, fontVariationSettings: "'FILL' 1" }}>
                                    star
                                  </span>
                                  {drv.rating?.toFixed(1) ?? '—'}
                                </span>
                              </td>
                              <td style={{ padding: '16px 24px', whiteSpace: 'nowrap' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                  <span
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      padding: '5px 12px',
                                      borderRadius: 9999,
                                      fontSize: 10.5,
                                      fontWeight: 700,
                                      textTransform: 'uppercase',
                                      letterSpacing: '0.04em',
                                      background: access === 'active' ? '#e6efe8' : access === 'pending' ? '#ffdeac' : '#e3e2e2',
                                      color: access === 'active' ? '#145C30' : access === 'pending' ? '#604100' : '#5f5e5e',
                                    }}
                                  >
                                    {access === 'active' ? 'Active' : access === 'pending' ? 'Invite Pending' : 'No Email'}
                                  </span>
                                  {access !== 'no-email' && (
                                    <button
                                      onClick={() => resendInvite(drv.id)}
                                      disabled={resendingDriverId === drv.id}
                                      style={{
                                        background: 'none',
                                        border: 'none',
                                        color: '#145C30',
                                        fontSize: 12,
                                        fontWeight: 700,
                                        cursor: resendingDriverId === drv.id ? 'default' : 'pointer',
                                        opacity: resendingDriverId === drv.id ? 0.6 : 1,
                                        padding: 0,
                                      }}
                                    >
                                      {resendingDriverId === drv.id ? 'Sending…' : 'Resend Invite'}
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          )
                        })}
                        {driversList.length === 0 && (
                          <tr>
                            <td colSpan={6} style={{ padding: '32px 24px', textAlign: 'center', color: '#707a6c', fontSize: 14 }}>
                              No drivers added yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeNav === 'users' && (
              <div style={{ padding: 'clamp(16px, 3vw, 32px)' }}>
                <div style={{ background: '#ffffff', border: '1px solid #e3e2e2', borderRadius: 16, overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                  <div style={{ padding: '16px 24px', borderBottom: '1px solid #e3e2e2', background: '#f5f3f3' }}>
                    <h2 style={{ margin: 0, fontWeight: 700, fontSize: 18, color: '#1b1c1c' }}>Registered Users</h2>
                  </div>
                  {userActionMessage && (
                    <div style={{ ...errorBannerStyle, background: '#f5f3f3', border: '1px solid #e3e2e2', color: '#40493d', margin: '16px 24px 0' }}>
                      {userActionMessage}
                    </div>
                  )}
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 780 }}>
                      <thead>
                        <tr style={{ background: '#efeded' }}>
                          <th style={thStyle}>User</th>
                          <th style={thStyle}>Email</th>
                          <th style={thStyle}>Phone</th>
                          <th style={thStyle}>Role</th>
                          <th style={thStyle}>Joined</th>
                          <th style={thStyle}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {usersList.map((u) => {
                          const isSelf = u.id === auth.user.id
                          const isAdmin = u.role === 'ADMIN'
                          const hasDriverProfile = driversList.some((d) => d.email === u.email)
                          const busy = userActionId === u.id
                          return (
                            <tr key={u.id} style={{ borderTop: '1px solid #e3e2e2' }}>
                              <td style={{ padding: '16px 24px', whiteSpace: 'nowrap' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                  <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#1f5c34', color: '#dcefe0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
                                    {initialsOf(u.name)}
                                  </div>
                                  <span style={{ fontSize: 14.5, fontWeight: 600, color: '#1b1c1c' }}>
                                    {u.name}
                                    {isSelf && <span style={{ color: '#707a6c', fontWeight: 500 }}> (you)</span>}
                                  </span>
                                </div>
                              </td>
                              <td style={{ padding: '16px 24px', fontSize: 13.5, color: '#40493d', whiteSpace: 'nowrap' }}>{u.email}</td>
                              <td style={{ padding: '16px 24px', fontSize: 13.5, color: '#40493d', whiteSpace: 'nowrap' }}>{u.phone ?? '—'}</td>
                              <td style={{ padding: '16px 24px' }}>
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    padding: '5px 12px',
                                    borderRadius: 9999,
                                    fontSize: 10.5,
                                    fontWeight: 700,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.04em',
                                    background: isAdmin ? '#e6efe8' : '#e3e2e2',
                                    color: isAdmin ? '#145C30' : '#5f5e5e',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {u.role}
                                </span>
                              </td>
                              <td style={{ padding: '16px 24px', fontSize: 13.5, color: '#40493d', whiteSpace: 'nowrap' }}>{formatDate(u.createdAt)}</td>
                              <td style={{ padding: '16px 24px', whiteSpace: 'nowrap' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                  {!isSelf && (
                                    <button
                                      onClick={() => changeUserRole(u.id, isAdmin ? 'PASSENGER' : 'ADMIN')}
                                      disabled={busy}
                                      style={{ background: 'none', border: 'none', color: '#145C30', fontSize: 12, fontWeight: 700, cursor: busy ? 'default' : 'pointer', opacity: busy ? 0.6 : 1, padding: 0 }}
                                    >
                                      {isAdmin ? 'Make Passenger' : 'Make Admin'}
                                    </button>
                                  )}
                                  <button
                                    onClick={() => convertToDriver(u.id)}
                                    disabled={busy || hasDriverProfile}
                                    style={{ background: 'none', border: 'none', color: hasDriverProfile ? '#707a6c' : '#145C30', fontSize: 12, fontWeight: 700, cursor: busy || hasDriverProfile ? 'default' : 'pointer', opacity: busy ? 0.6 : 1, padding: 0 }}
                                  >
                                    {hasDriverProfile ? 'Driver Profile Exists' : 'Make Driver'}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          )
                        })}
                        {usersList.length === 0 && (
                          <tr>
                            <td colSpan={6} style={{ padding: '32px 24px', textAlign: 'center', color: '#707a6c', fontSize: 14 }}>
                              No registered users yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Settings */}
            {activeNav === 'settings' && (
              <div style={{ padding: 'clamp(16px, 3vw, 32px)', display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 640 }}>
                <div style={{ background: '#ffffff', border: '1px solid #e3e2e2', borderRadius: 16, padding: 24, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                  <h2 style={{ margin: '0 0 18px', fontWeight: 700, fontSize: 17, color: '#1b1c1c' }}>Business Profile</h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div>
                      <label style={labelStyle}>Company Name</label>
                      <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} style={inputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>Support Phone</label>
                      <input type="tel" value={supportPhone} onChange={(e) => setSupportPhone(e.target.value)} style={inputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>Support Email</label>
                      <input type="email" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} style={inputStyle} />
                    </div>
                  </div>
                </div>

                <div style={{ background: '#ffffff', border: '1px solid #e3e2e2', borderRadius: 16, padding: 24, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                  <h2 style={{ margin: '0 0 18px', fontWeight: 700, fontSize: 17, color: '#1b1c1c' }}>Notification Preferences</h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                    {[
                      { label: 'SMS Alerts', desc: 'New requests via text message', val: notifSms, set: setNotifSms },
                      { label: 'Email Alerts', desc: 'Daily summary and quote receipts', val: notifEmail, set: setNotifEmail },
                      { label: 'Push Notifications', desc: 'Real-time browser alerts for urgent requests', val: notifPush, set: setNotifPush },
                    ].map((row) => (
                      <div key={row.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div>
                          <div style={{ fontSize: 14.5, fontWeight: 600, color: '#1b1c1c' }}>{row.label}</div>
                          <div style={{ fontSize: 12.5, color: '#5f5e5e' }}>{row.desc}</div>
                        </div>
                        <button
                          onClick={() => row.set((v) => !v)}
                          style={{ width: 44, height: 24, borderRadius: 9999, border: 'none', cursor: 'pointer', background: row.val ? '#145C30' : '#bfcaba', position: 'relative', padding: 0, flexShrink: 0 }}
                        >
                          <span
                            style={{
                              position: 'absolute',
                              top: 2,
                              left: row.val ? 22 : 2,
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
                    ))}
                  </div>
                </div>

                {settingsError && <div style={errorBannerStyle}>{settingsError}</div>}

                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <button
                    onClick={saveSettings}
                    style={{ padding: '13px 28px', borderRadius: 10, border: 'none', background: '#145C30', color: '#ffffff', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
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
            )}
          </>
        )}
      </div>

      {/* Quote drawer */}
      {drawerOpen && activeRequest && (
        <div onClick={closeDrawer} style={{ position: 'fixed', inset: 0, background: 'rgba(20,24,22,0.45)', zIndex: 60, animation: 'fadeIn 0.2s ease' }}>
          <div
            onClick={stopClick}
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              height: '100%',
              width: 'min(440px, 100%)',
              background: '#ffffff',
              boxShadow: '-12px 0 40px rgba(0,0,0,0.15)',
              animation: 'slideInDrawer 0.3s ease',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div style={{ padding: '22px 24px', borderBottom: '1px solid #e3e2e2', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <h2 style={{ fontWeight: 700, fontSize: 19, margin: 0, color: '#1b1c1c' }}>
                  {editingRequest ? 'Edit Request' : 'Formulate Quote'}
                </h2>
                <div style={{ fontSize: 13, color: '#5f5e5e', marginTop: 4 }}>Request ID: {shortId(activeRequest.id)}</div>
              </div>
              <div style={{ display: 'flex', gap: 2 }}>
                {!editingRequest && (
                  <>
                    <button onClick={startEditingRequest} aria-label="Edit request" style={{ background: 'none', border: 'none', padding: 6, cursor: 'pointer', display: 'flex', color: '#5f5e5e' }}>
                      <span className="msi" style={{ fontSize: 20 }}>
                        edit
                      </span>
                    </button>
                    <button
                      onClick={() => {
                        setDeleteRequestError(null)
                        setDeleteRequestModalOpen(true)
                      }}
                      aria-label="Delete request"
                      style={{ background: 'none', border: 'none', padding: 6, cursor: 'pointer', display: 'flex', color: '#ba1a1a' }}
                    >
                      <span className="msi" style={{ fontSize: 20 }}>
                        delete
                      </span>
                    </button>
                  </>
                )}
                <button onClick={closeDrawer} aria-label="Close" style={{ background: 'none', border: 'none', padding: 6, cursor: 'pointer', display: 'flex', color: '#5f5e5e' }}>
                  <span className="msi" style={{ fontSize: 22 }}>
                    close
                  </span>
                </button>
              </div>
            </div>

            {editingRequest ? (
              <div style={{ padding: 24, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={labelStyle}>Passenger Name</label>
                  <input type="text" value={editPassengerName} onChange={(e) => setEditPassengerName(e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Phone</label>
                  <input type="tel" value={editPassengerPhone} onChange={(e) => setEditPassengerPhone(e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Email</label>
                  <input type="email" value={editPassengerEmail} onChange={(e) => setEditPassengerEmail(e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Pickup</label>
                  <input type="text" value={editPickup} onChange={(e) => setEditPickup(e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Dropoff</label>
                  <input type="text" value={editDropoff} onChange={(e) => setEditDropoff(e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Pickup Date & Time</label>
                  <input type="datetime-local" value={editPickupAt} onChange={(e) => setEditPickupAt(e.target.value)} style={inputStyle} />
                </div>

                {editError && <div style={errorBannerStyle}>{editError}</div>}

                <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                  <button
                    onClick={cancelEditingRequest}
                    disabled={editSubmitting}
                    style={{ flex: 1, padding: '13px 16px', borderRadius: 10, border: '1px solid #e3e2e2', background: '#ffffff', color: '#1b1c1c', fontWeight: 700, fontSize: 13.5, cursor: editSubmitting ? 'default' : 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveRequestEdits}
                    disabled={editSubmitting}
                    style={{ flex: 1, padding: '13px 16px', borderRadius: 10, border: 'none', background: '#145C30', color: '#ffffff', fontWeight: 700, fontSize: 13.5, cursor: editSubmitting ? 'default' : 'pointer', opacity: editSubmitting ? 0.7 : 1 }}
                  >
                    {editSubmitting ? 'Saving…' : 'Save Changes'}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div style={{ padding: 24, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 22 }}>
                  <div style={{ display: 'flex', gap: 14 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 2 }}>
                      <span className="msi" style={{ color: '#145C30', fontSize: 20 }}>
                        my_location
                      </span>
                      <div style={{ width: 2, flex: 1, background: '#bfcaba', minHeight: 40, margin: '4px 0' }} />
                      <span className="msi" style={{ color: '#ba1a1a', fontSize: 20 }}>
                        location_on
                      </span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1 }}>
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: '#5f5e5e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Pickup Point</div>
                        <div style={{ fontSize: 15, fontWeight: 700, color: '#1b1c1c', marginTop: 2 }}>{activeRequest.pickup}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: '#5f5e5e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Destination</div>
                        <div style={{ fontSize: 15, fontWeight: 700, color: '#1b1c1c', marginTop: 2 }}>{activeRequest.dropoff}</div>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '10px 14px',
                      borderRadius: 10,
                      background: '#f5f3f3',
                    }}
                  >
                    <span className="msi" style={{ color: '#5f5e5e', fontSize: 18 }}>
                      schedule
                    </span>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#5f5e5e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Scheduled Pickup
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#1b1c1c', marginTop: 2 }}>
                        {activeRequest.pickupAt ? formatDateTime(activeRequest.pickupAt) : 'Not specified'}
                      </div>
                    </div>
                  </div>

                  <div style={{ height: 150, flexShrink: 0, borderRadius: 12, border: '1px solid #e3e2e2', position: 'relative', overflow: 'hidden' }}>
                    <RouteMap
                      pickup={activeRequest.pickup}
                      dropoff={activeRequest.dropoff}
                      fallbackDistanceLabel={activeRequest.distanceKm ? `${activeRequest.distanceKm.toFixed(1)} KM` : undefined}
                    />
                  </div>

                  <div style={{ background: '#f5f3f3', border: '1px solid #e3e2e2', borderRadius: 12, padding: 16 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#5f5e5e', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>Contact</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 6 }}>
                      <span style={{ color: '#5f5e5e' }}>Phone</span>
                      <span style={{ fontWeight: 600, color: '#1b1c1c' }}>{activeRequest.passengerPhone}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                      <span style={{ color: '#5f5e5e' }}>Email</span>
                      <span style={{ fontWeight: 600, color: '#1b1c1c' }}>{activeRequest.passengerEmail ?? '—'}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#5f5e5e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Fare Breakdown</div>
                    <div>
                      <label style={labelStyle}>Base Fare (KES)</label>
                      <input type="number" placeholder="0.00" value={baseFare} onChange={(e) => setBaseFare(e.target.value)} style={inputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>Distance Charge (KES)</label>
                      <input type="number" placeholder="0.00" value={distanceCharge} onChange={(e) => setDistanceCharge(e.target.value)} style={inputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>Waiting Time Charge (KES)</label>
                      <input type="number" placeholder="0.00" value={waitingCharge} onChange={(e) => setWaitingCharge(e.target.value)} style={inputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>Extra Charges (tolls, parking, etc.)</label>
                      <input type="number" placeholder="0.00" value={extraCharges} onChange={(e) => setExtraCharges(e.target.value)} style={inputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>Discount (KES)</label>
                      <input type="number" placeholder="0.00" value={discount} onChange={(e) => setDiscount(e.target.value)} style={inputStyle} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderRadius: 10, background: '#e6efe8' }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#145C30', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Total</span>
                      <span style={{ fontSize: 19, fontWeight: 800, color: '#145C30' }}>{formatKES(computedTotal)}</span>
                    </div>
                  </div>

                  <div>
                    <label style={labelStyle}>Quote Valid Until</label>
                    <input type="date" value={quoteValidUntil} onChange={(e) => setQuoteValidUntil(e.target.value)} style={inputStyle} />
                  </div>

                  <div>
                    <label style={labelStyle}>Terms & Conditions (shown to client)</label>
                    <textarea
                      placeholder="e.g. Fare is subject to traffic conditions. 50% deposit required to confirm booking."
                      value={quoteTerms}
                      onChange={(e) => setQuoteTerms(e.target.value)}
                      rows={3}
                      style={{ width: '100%', padding: 14, borderRadius: 10, border: '1px solid #e3e2e2', fontSize: 14, fontFamily: "'Inter', sans-serif", background: '#f5f3f3', color: '#1b1c1c', resize: 'vertical' }}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>Admin Notes / Driver Instructions</label>
                    <textarea
                      placeholder="Mention to the driver that the passenger has extra luggage..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={4}
                      style={{ width: '100%', padding: 14, borderRadius: 10, border: '1px solid #e3e2e2', fontSize: 14, fontFamily: "'Inter', sans-serif", background: '#f5f3f3', color: '#1b1c1c', resize: 'vertical' }}
                    />
                  </div>

                  {quoteError && <div style={errorBannerStyle}>{quoteError}</div>}
                </div>

                <div style={{ padding: '20px 24px', borderTop: '1px solid #e3e2e2' }}>
                  <button
                    onClick={sendQuote}
                    disabled={quoteSubmitting}
                    style={{ width: '100%', padding: 16, borderRadius: 12, border: 'none', background: '#145C30', color: '#ffffff', fontWeight: 700, fontSize: 15, cursor: quoteSubmitting ? 'default' : 'pointer', opacity: quoteSubmitting ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 8px 20px -6px rgba(20,92,48,0.4)' }}
                  >
                    <span className="msi" style={{ fontSize: 18 }}>
                      send
                    </span>
                    {quoteSubmitting ? 'Sending…' : 'Send Quote to Passenger'}
                  </button>
                  <p style={{ textAlign: 'center', fontSize: 10.5, color: '#707a6c', margin: '12px 0 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Passenger will receive an email with the full breakdown
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Delete request confirmation */}
      {deleteRequestModalOpen && activeRequest && (
        <div
          onClick={() => !deletingRequest && setDeleteRequestModalOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(20,24,22,0.45)', zIndex: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, animation: 'fadeIn 0.2s ease' }}
        >
          <div
            onClick={stopClick}
            style={{ background: '#ffffff', borderRadius: 16, padding: 24, maxWidth: 400, width: '100%', boxShadow: '0 20px 60px -20px rgba(0,0,0,0.3)' }}
          >
            <h2 style={{ fontWeight: 800, fontSize: 18, margin: '0 0 8px', color: '#1b1c1c' }}>Delete this request?</h2>
            <p style={{ fontSize: 13.5, color: '#5f5e5e', lineHeight: 1.6, margin: '0 0 18px' }}>
              This permanently removes {activeRequest.passengerName}'s quote request ({shortId(activeRequest.id)}). This cannot be undone.
            </p>
            {deleteRequestError && <div style={{ ...errorBannerStyle, margin: '0 0 16px' }}>{deleteRequestError}</div>}
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => setDeleteRequestModalOpen(false)}
                disabled={deletingRequest}
                style={{ flex: 1, padding: '12px 16px', borderRadius: 10, border: '1px solid #e3e2e2', background: '#ffffff', color: '#1b1c1c', fontWeight: 700, fontSize: 13.5, cursor: deletingRequest ? 'default' : 'pointer', fontFamily: "'Inter', sans-serif" }}
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteRequest}
                disabled={deletingRequest}
                style={{ flex: 1, padding: '12px 16px', borderRadius: 10, border: 'none', background: '#ba1a1a', color: '#ffffff', fontWeight: 700, fontSize: 13.5, cursor: deletingRequest ? 'default' : 'pointer', fontFamily: "'Inter', sans-serif" }}
              >
                {deletingRequest ? 'Deleting…' : 'Delete Request'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add driver drawer */}
      {driverDrawerOpen && (
        <div onClick={closeDriverDrawer} style={{ position: 'fixed', inset: 0, background: 'rgba(20,24,22,0.45)', zIndex: 60, animation: 'fadeIn 0.2s ease' }}>
          <div
            onClick={stopClick}
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              height: '100%',
              width: 'min(420px, 100%)',
              background: '#ffffff',
              boxShadow: '-12px 0 40px rgba(0,0,0,0.15)',
              animation: 'slideInDrawer 0.3s ease',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div style={{ padding: '22px 24px', borderBottom: '1px solid #e3e2e2', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <h2 style={{ fontWeight: 700, fontSize: 19, margin: 0, color: '#1b1c1c' }}>Add New Driver</h2>
                <div style={{ fontSize: 13, color: '#5f5e5e', marginTop: 4 }}>Register a driver and vehicle to the fleet</div>
              </div>
              <button onClick={closeDriverDrawer} aria-label="Close" style={{ background: 'none', border: 'none', padding: 6, cursor: 'pointer', display: 'flex', color: '#5f5e5e' }}>
                <span className="msi" style={{ fontSize: 22 }}>
                  close
                </span>
              </button>
            </div>
            <div style={{ padding: 24, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={labelStyle}>Full Name</label>
                <input type="text" placeholder="e.g. David Kamau" value={newDriverName} onChange={(e) => setNewDriverName(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Phone Number</label>
                <div style={{ display: 'flex' }}>
                  <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', padding: '0 14px', borderRadius: '10px 0 0 10px', border: '1px solid #e3e2e2', borderRight: '1px solid #bfcaba', fontSize: 14.5, color: '#5f5e5e', background: '#f5f3f3' }}>
                    +254
                  </div>
                  <input
                    type="tel"
                    placeholder="712 345 678"
                    value={newDriverPhone}
                    onChange={(e) => setNewDriverPhone(e.target.value)}
                    style={{ flex: 1, minWidth: 0, padding: '13px 14px', borderRadius: '0 10px 10px 0', border: '1px solid #e3e2e2', fontSize: 14.5, fontFamily: "'Inter', sans-serif", background: '#f5f3f3', color: '#1b1c1c' }}
                  />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Email Address *</label>
                <input
                  type="email"
                  placeholder="david.kamau@example.com"
                  value={newDriverEmail}
                  onChange={(e) => setNewDriverEmail(e.target.value)}
                  required
                  style={inputStyle}
                />
                <p style={{ fontSize: 11.5, color: '#707a6c', margin: '6px 0 0' }}>
                  We'll email this address a link to set their password and access the driver dashboard.
                </p>
              </div>
              <div>
                <label style={labelStyle}>Driver's License Number</label>
                <input
                  type="text"
                  placeholder="DL-12345"
                  value={newDriverLicense}
                  onChange={(e) => setNewDriverLicense(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <hr style={{ border: 'none', borderTop: '1px solid #e3e2e2', margin: '2px 0' }} />
              <div style={{ fontSize: 11, fontWeight: 700, color: '#5f5e5e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Vehicle Details</div>
              <div>
                <label style={labelStyle}>Make / Model</label>
                <input
                  type="text"
                  placeholder="Toyota Fielder"
                  value={newDriverVehicle}
                  onChange={(e) => setNewDriverVehicle(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Plate Number</label>
                <input
                  type="text"
                  placeholder="KCD 123X"
                  value={newDriverPlate}
                  onChange={(e) => setNewDriverPlate(e.target.value)}
                  style={inputStyle}
                />
              </div>
              {driverError && <div style={errorBannerStyle}>{driverError}</div>}
            </div>
            <div style={{ padding: '20px 24px', borderTop: '1px solid #e3e2e2' }}>
              <button
                onClick={addDriver}
                disabled={driverSubmitting}
                style={{ width: '100%', padding: 16, borderRadius: 12, border: 'none', background: '#145C30', color: '#ffffff', fontWeight: 700, fontSize: 15, cursor: driverSubmitting ? 'default' : 'pointer', opacity: driverSubmitting ? 0.7 : 1 }}
              >
                {driverSubmitting ? 'Adding…' : 'Add Driver'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
