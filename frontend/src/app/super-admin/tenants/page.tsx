'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import { formatDate, TENANT_STATUS_COLORS } from '@/lib/utils'
import { Plus, Search, CheckCircle, Loader2 } from 'lucide-react'

export default function TenantsPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    name: '', email: '', phone: '', address: '',
    adminEmail: '', adminPassword: '', adminName: '', plan: 'BASIC',
  })
  const [formError, setFormError] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['tenants', page, search, status],
    queryFn: () => api.get('/tenants', { params: { page, search, status, limit: 20 } }).then(r => r.data),
  })

  const createMutation = useMutation({
    mutationFn: (d: any) => api.post('/tenants', d),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenants'] })
      setShowForm(false)
    },
    onError: (err: any) => setFormError(err.response?.data?.error || 'Failed to create company'),
  })

  const approveMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/tenants/${id}/approve`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tenants'] }),
  })

  const tenants = data?.data || []
  const meta = data?.meta || {}

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Water Companies</h1>
          <p className="text-gray-500 text-sm">{meta.total || 0} companies registered</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          <Plus size={16} /> Add Company
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search companies..." className="pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <select value={status} onChange={e => setStatus(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
          <option value="">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="PENDING">Pending</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                {['Company', 'Email', 'Phone', 'Plan', 'Users', 'Status', 'Created', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-gray-500 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8} className="text-center py-10"><Loader2 className="animate-spin mx-auto" size={20} /></td></tr>
              ) : tenants.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-10 text-gray-400">No companies found</td></tr>
              ) : tenants.map((t: any) => (
                <tr key={t.id} className="border-t border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{t.name}</td>
                  <td className="px-4 py-3 text-gray-500">{t.email}</td>
                  <td className="px-4 py-3 text-gray-500">{t.phone || '-'}</td>
                  <td className="px-4 py-3">{t.subscription?.plan || '-'}</td>
                  <td className="px-4 py-3 text-center">{t._count?.users || 0}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${TENANT_STATUS_COLORS[t.status]}`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(t.createdAt)}</td>
                  <td className="px-4 py-3">
                    {t.status === 'PENDING' && (
                      <button
                        onClick={() => approveMutation.mutate(t.id)}
                        className="flex items-center gap-1 text-xs text-green-700 bg-green-100 hover:bg-green-200 px-2 py-1 rounded"
                      >
                        <CheckCircle size={12} /> Approve
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Company Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl w-full max-w-lg p-6 my-8">
            <h2 className="text-lg font-semibold mb-4">Register New Water Company</h2>
            {formError && <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg">{formError}</div>}
            <form onSubmit={e => { e.preventDefault(); createMutation.mutate(form) }} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: 'name', label: 'Company Name', req: true },
                  { key: 'email', label: 'Company Email', req: true },
                  { key: 'phone', label: 'Phone', req: false },
                  { key: 'address', label: 'Address', req: false },
                  { key: 'adminName', label: 'Admin Full Name', req: true },
                  { key: 'adminEmail', label: 'Admin Email', req: true },
                  { key: 'adminPassword', label: 'Admin Password', req: true },
                ].map(f => (
                  <div key={f.key}>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      {f.label} {f.req && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      value={(form as any)[f.key]}
                      onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                      type={f.key === 'adminPassword' ? 'password' : 'text'}
                      className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Plan</label>
                  <select value={form.plan} onChange={e => setForm({ ...form, plan: e.target.value })}
                    className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm">
                    <option value="BASIC">Basic</option>
                    <option value="STANDARD">Standard</option>
                    <option value="PREMIUM">Premium</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit" disabled={createMutation.isPending}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 disabled:opacity-60">
                  {createMutation.isPending ? 'Creating...' : 'Create Company'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
