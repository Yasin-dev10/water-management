'use client'

import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import { Building2, Users, CheckCircle, Clock, Ban, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { formatDate } from '@/lib/utils'

const TENANT_STATUS_COLORS: Record<string, string> = {
  ACTIVE: 'bg-green-100 text-green-700',
  PENDING: 'bg-yellow-100 text-yellow-700',
  INACTIVE: 'bg-gray-100 text-gray-600',
  SUSPENDED: 'bg-red-100 text-red-700',
}

export default function SuperAdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'super-admin'],
    queryFn: () => api.get('/dashboard/super-admin').then(r => r.data),
  })

  if (isLoading) {
    return <div className="flex justify-center py-20"><Loader2 className="animate-spin" size={24} /></div>
  }

  const stats = data?.stats || {}
  const recentTenants = data?.recentTenants || []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Super Admin Dashboard</h1>
        <p className="text-gray-500 text-sm">Manage all water companies on the platform</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Companies', value: stats.totalTenants, icon: Building2, color: 'bg-blue-500' },
          { label: 'Active Companies', value: stats.activeTenants, icon: CheckCircle, color: 'bg-green-500' },
          { label: 'Pending Approval', value: stats.pendingTenants, icon: Clock, color: 'bg-yellow-500' },
          { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'bg-purple-500' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-500">{s.label}</p>
              <div className={`p-2 rounded-lg ${s.color}`}>
                <s.icon size={18} className="text-white" />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{s.value ?? 0}</p>
          </div>
        ))}
      </div>

      {/* Recent Tenants */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Recent Water Companies</h2>
          <Link href="/super-admin/tenants" className="text-sm text-blue-600 hover:underline">
            View All
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Company</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Email</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Plan</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Users</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Status</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Created</th>
              </tr>
            </thead>
            <tbody>
              {recentTenants.map((t: any) => (
                <tr key={t.id} className="border-t border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{t.name}</td>
                  <td className="px-4 py-3 text-gray-500">{t.email}</td>
                  <td className="px-4 py-3 text-gray-500">{t.subscription?.plan || '-'}</td>
                  <td className="px-4 py-3 text-center">{t._count?.users || 0}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${TENANT_STATUS_COLORS[t.status]}`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
