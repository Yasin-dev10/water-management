import Cookies from 'js-cookie'
import api from './api'

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthUser {
  id: string
  email: string
  fullName: string
  role: string
  tenant?: { id: string; name: string; slug: string; logoUrl?: string }
}

export const login = async (credentials: LoginCredentials) => {
  const { data } = await api.post('/auth/login', credentials)
  Cookies.set('accessToken', data.accessToken, { expires: 7, secure: true, sameSite: 'strict' })
  Cookies.set('refreshToken', data.refreshToken, { expires: 30, secure: true, sameSite: 'strict' })
  return data
}

export const logout = async () => {
  try { await api.post('/auth/logout') } catch {}
  Cookies.remove('accessToken')
  Cookies.remove('refreshToken')
  window.location.href = '/login'
}

export const getMe = async (): Promise<AuthUser> => {
  const { data } = await api.get('/auth/me')
  return data
}

export const isAuthenticated = (): boolean => !!Cookies.get('accessToken')

export const isSuperAdmin = (user?: AuthUser): boolean => user?.role === 'SUPER_ADMIN'
export const isTenantAdmin = (user?: AuthUser): boolean => user?.role === 'TENANT_ADMIN'
export const isCashier = (user?: AuthUser): boolean => user?.role === 'CASHIER'
export const isMeterReader = (user?: AuthUser): boolean => user?.role === 'METER_READER'
export const isTechnician = (user?: AuthUser): boolean => user?.role === 'TECHNICIAN'
