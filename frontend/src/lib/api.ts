export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

export type Role = 'PASSENGER' | 'DRIVER' | 'ADMIN'
export type DriverStatus = 'ONLINE' | 'OFFLINE'
export type TripStatus =
  | 'QUOTE_REQUESTED'
  | 'QUOTE_SENT'
  | 'ACCEPTED'
  | 'PICKING_UP'
  | 'EN_ROUTE'
  | 'ARRIVING'
  | 'COMPLETED'
  | 'CANCELLED'

export type AuthUser = { id: string; name: string; email: string; role: Role }

export type Driver = {
  id: string
  name: string
  phone: string
  email: string | null
  license: string | null
  vehicle: string
  plate: string
  status: DriverStatus
  rating: number | null
  hasPassword: boolean
  invitedAt: string | null
}

export type Trip = {
  id: string
  passengerId: string | null
  passengerName: string
  passengerPhone: string
  passengerEmail: string | null
  pickup: string
  pickupAt: string | null
  stops: string[]
  dropoff: string
  distanceKm: number | null
  fare: number | null
  baseFare: number | null
  distanceCharge: number | null
  waitingCharge: number | null
  extraCharges: number | null
  discount: number | null
  quoteValidUntil: string | null
  quoteTerms: string | null
  notes: string | null
  status: TripStatus
  driverId: string | null
  driver: Driver | null
  rating: number | null
  requestedAt: string
  quotedAt: string | null
  completedAt: string | null
}

export type Profile = {
  id: string
  name: string
  email: string
  phone: string | null
  role: Role
  notifSms: boolean
  notifEmail: boolean
  createdAt: string
}

export type AdminUser = {
  id: string
  name: string
  email: string
  phone: string | null
  role: Role
  createdAt: string
}

export type BusinessSettings = {
  companyName: string
  supportPhone: string
  supportEmail: string
  notifSms: boolean
  notifEmail: boolean
  notifPush: boolean
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, options: RequestInit = {}, token?: string | null): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  const isJson = res.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await res.json() : null

  if (!res.ok) {
    throw new ApiError(data?.error ?? `Request failed with status ${res.status}`, res.status)
  }

  return data as T
}

export const api = {
  signup: (body: { name: string; email: string; phone?: string; password: string }) =>
    request<{ token: string; user: AuthUser }>('/api/auth/signup', { method: 'POST', body: JSON.stringify(body) }),

  login: (body: { email: string; password: string }) =>
    request<{ token: string; user: AuthUser }>('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),

  driverLogin: (body: { email: string; password: string }) =>
    request<{ token: string; user: AuthUser }>('/api/drivers/login', { method: 'POST', body: JSON.stringify(body) }),

  setDriverPassword: (body: { token: string; password: string }) =>
    request<{ token: string; user: AuthUser }>('/api/drivers/set-password', { method: 'POST', body: JSON.stringify(body) }),

  forgotPassword: (body: { email: string }) =>
    request<{ message: string }>('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify(body) }),

  resetPassword: (body: { token: string; password: string }) =>
    request<{ token: string; user: AuthUser }>('/api/auth/reset-password', { method: 'POST', body: JSON.stringify(body) }),

  driverForgotPassword: (body: { email: string }) =>
    request<{ message: string }>('/api/drivers/forgot-password', { method: 'POST', body: JSON.stringify(body) }),

  driverResetPassword: (body: { token: string; password: string }) =>
    request<{ token: string; user: AuthUser }>('/api/drivers/reset-password', { method: 'POST', body: JSON.stringify(body) }),

  requestQuote: (
    body: {
      pickup: string
      pickupAt: string
      dropoff: string
      stops: string[]
      name: string
      phone: string
      email: string
    },
    token?: string | null
  ) => request<{ trip: Trip; referenceId: string }>('/api/quotes', { method: 'POST', body: JSON.stringify(body) }, token),

  trips: (userId: string, scope: 'upcoming' | 'past', token?: string | null) =>
    request<{ trips: Trip[] }>(`/api/trips?userId=${encodeURIComponent(userId)}&scope=${scope}`, {}, token),

  drivers: () => request<{ drivers: Driver[] }>('/api/drivers'),

  addDriver: (
    body: { name: string; phone: string; email: string; license?: string; vehicle?: string; plate?: string },
    token: string
  ) => request<{ driver: Driver; emailError?: string }>('/api/drivers', { method: 'POST', body: JSON.stringify(body) }, token),

  updateDriver: (
    id: string,
    body: Partial<{ email: string; phone: string; vehicle: string; plate: string; license: string }>,
    token: string
  ) => request<{ driver: Driver }>(`/api/drivers/${id}`, { method: 'PATCH', body: JSON.stringify(body) }, token),

  resendDriverInvite: (driverId: string, token: string) =>
    request<{ driver: Driver }>(`/api/drivers/${driverId}/invite`, { method: 'POST' }, token),

  getMyDriverProfile: (token: string) => request<{ driver: Driver }>('/api/drivers/me', {}, token),

  updateMyDriverStatus: (status: DriverStatus, token: string) =>
    request<{ driver: Driver }>('/api/drivers/me/status', { method: 'PATCH', body: JSON.stringify({ status }) }, token),

  myDriverTrips: (scope: 'active' | 'history', token: string) =>
    request<{ trips: Trip[] }>(`/api/drivers/me/trips?scope=${scope}`, {}, token),

  advanceMyTrip: (tripId: string, token: string) =>
    request<{ trip: Trip }>(`/api/drivers/me/trips/${tripId}/advance`, { method: 'POST' }, token),

  assignDriverToTrip: (tripId: string, driverId: string, token: string) =>
    request<{ trip: Trip }>(`/api/admin/trips/${tripId}/assign`, { method: 'PATCH', body: JSON.stringify({ driverId }) }, token),

  adminRequests: (token: string) => request<{ requests: Trip[] }>('/api/admin/requests', {}, token),

  adminUpdateRequest: (
    id: string,
    body: Partial<{
      passengerName: string
      passengerPhone: string
      passengerEmail: string
      pickup: string
      pickupAt: string
      stops: string[]
      dropoff: string
    }>,
    token: string
  ) => request<{ trip: Trip }>(`/api/admin/requests/${id}`, { method: 'PATCH', body: JSON.stringify(body) }, token),

  adminDeleteRequest: (id: string, token: string) =>
    request<void>(`/api/admin/requests/${id}`, { method: 'DELETE' }, token),

  adminQuoteRequest: (
    id: string,
    body: {
      baseFare: number
      distanceCharge?: number
      waitingCharge?: number
      extraCharges?: number
      discount?: number
      quoteValidUntil?: string
      quoteTerms?: string
      notes?: string
    },
    token: string
  ) => request<{ trip: Trip }>(`/api/admin/requests/${id}/quote`, { method: 'POST', body: JSON.stringify(body) }, token),

  adminActiveTrips: (token: string) => request<{ trips: Trip[] }>('/api/admin/trips/active', {}, token),

  adminCompletedTrips: (token: string) => request<{ trips: Trip[] }>('/api/admin/trips/completed', {}, token),

  adminUsers: (token: string) => request<{ users: AdminUser[] }>('/api/admin/users', {}, token),

  updateUserRole: (id: string, role: 'ADMIN' | 'PASSENGER', token: string) =>
    request<{ user: AdminUser }>(`/api/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify({ role }) }, token),

  makeUserDriver: (id: string, token: string) =>
    request<{ driver: Driver; emailError?: string }>(`/api/admin/users/${id}/make-driver`, { method: 'POST' }, token),

  getProfile: (id: string, token: string) => request<{ user: Profile }>(`/api/users/${id}`, {}, token),

  updateProfile: (
    id: string,
    body: Partial<{ name: string; phone: string; notifSms: boolean; notifEmail: boolean }>,
    token: string
  ) => request<{ user: Profile }>(`/api/users/${id}`, { method: 'PATCH', body: JSON.stringify(body) }, token),

  deleteAccount: (id: string, token: string) =>
    request<void>(`/api/users/${id}`, { method: 'DELETE' }, token),

  getBusinessSettings: (token: string) =>
    request<{ settings: BusinessSettings }>('/api/admin/settings', {}, token),

  updateBusinessSettings: (body: Partial<BusinessSettings>, token: string) =>
    request<{ settings: BusinessSettings }>('/api/admin/settings', { method: 'PATCH', body: JSON.stringify(body) }, token),
}
