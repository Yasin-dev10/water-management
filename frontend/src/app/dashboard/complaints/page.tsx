'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import { formatDateTime, COMPLAINT_STATUS_COLORS } from '@/lib/utils'
import { Loader2 } from 'lucide-react'

export default function ComplaintsPage() {
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['complaints', page, status],
    queryFn: () => api.get('/complaints', { params: { page, status, limit: 20 } }).then(r => r.data),
  })

  const complaints = data?.data || []
  const meta = data?.meta || {}

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Complaints</h1>
        <p className="text-gray-500 text-sm">{meta.total || 0} total complaints</p>
      </div>

      <div className="flex gap-3">
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
          <option value="">All Status</option>
          {['NEW','ASSIGNED','IN_PROGRESS','RESOLVED','CLOSED'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50">
              {['Complaint #', 'Customer', 'Type', 'Description', 'Status', 'Created'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-gray-500 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={6} className="text-center py-10"><Loader2 className="animate-spin mx-auto" size={20} /></td></tr>
            ) : complaints.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-10 text-gray-400">No complaints found</td></tr>
            ) : complaints.map((c: any) => (
              <tr key={c.id} className="border-t border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-xs">{c.complaintNumber}</td>
                <td className="px-4 py-3">{c.customer?.fullName}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs">{c.type}</span>
                </td>
                <td className="px-4 py-3 text-gray-500 max-w-[200px] truncate">{c.description}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${COMPLAINT_STATUS_COLORS[c.status]}`}>
                    {c.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500">{formatDateTime(c.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
