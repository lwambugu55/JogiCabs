import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { api, type AuthUser } from '../lib/api'

type AuthState = { user: AuthUser; token: string } | null

type SignupBody = { name: string; email: string; phone?: string; password: string }

type AuthContextValue = {
  auth: AuthState
  login: (email: string, password: string) => Promise<AuthUser>
  signup: (body: SignupBody) => Promise<AuthUser>
  loginDriver: (email: string, password: string) => Promise<AuthUser>
  setDriverPassword: (token: string, password: string) => Promise<AuthUser>
  forgotPassword: (email: string) => Promise<void>
  resetPassword: (token: string, password: string) => Promise<AuthUser>
  driverForgotPassword: (email: string) => Promise<void>
  driverResetPassword: (token: string, password: string) => Promise<AuthUser>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)
const STORAGE_KEY = 'jogicabs.auth'

function readStoredAuth(): AuthState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as AuthState) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>(readStoredAuth)

  useEffect(() => {
    if (auth) localStorage.setItem(STORAGE_KEY, JSON.stringify(auth))
    else localStorage.removeItem(STORAGE_KEY)
  }, [auth])

  const login = async (email: string, password: string) => {
    const { token, user } = await api.login({ email, password })
    setAuth({ token, user })
    return user
  }

  const signup = async (body: SignupBody) => {
    const { token, user } = await api.signup(body)
    setAuth({ token, user })
    return user
  }

  const loginDriver = async (email: string, password: string) => {
    const { token, user } = await api.driverLogin({ email, password })
    setAuth({ token, user })
    return user
  }

  const setDriverPassword = async (token: string, password: string) => {
    const { token: authToken, user } = await api.setDriverPassword({ token, password })
    setAuth({ token: authToken, user })
    return user
  }

  const forgotPassword = async (email: string) => {
    await api.forgotPassword({ email })
  }

  const resetPassword = async (token: string, password: string) => {
    const { token: authToken, user } = await api.resetPassword({ token, password })
    setAuth({ token: authToken, user })
    return user
  }

  const driverForgotPassword = async (email: string) => {
    await api.driverForgotPassword({ email })
  }

  const driverResetPassword = async (token: string, password: string) => {
    const { token: authToken, user } = await api.driverResetPassword({ token, password })
    setAuth({ token: authToken, user })
    return user
  }

  const logout = () => setAuth(null)

  return (
    <AuthContext.Provider
      value={{
        auth,
        login,
        signup,
        loginDriver,
        setDriverPassword,
        forgotPassword,
        resetPassword,
        driverForgotPassword,
        driverResetPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
