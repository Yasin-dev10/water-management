import { useQuery } from '@tanstack/react-query'
import { getMe, isAuthenticated, type AuthUser } from '../auth'

export const useAuth = () => {
  const { data: user, isLoading, error } = useQuery<AuthUser>({
    queryKey: ['auth', 'me'],
    queryFn: getMe,
    enabled: isAuthenticated(),
    retry: false,
    staleTime: 5 * 60 * 1000,
  })

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    error,
    isSuperAdmin: user?.role === 'SUPER_ADMIN',
    isTenantAdmin: user?.role === 'TENANT_ADMIN',
    isCashier: user?.role === 'CASHIER',
    isMeterReader: user?.role === 'METER_READER',
    isTechnician: user?.role === 'TECHNICIAN',
  }
}
