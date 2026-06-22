'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import { formatDate } from '@/lib/utils'
import { Loader2, Search } from 'lucide-react'

const METER_STATUS_COLORS: Record<string, string> = {
  ACTIVE: 'bg-green-100 text-green-700',
  INACTIVE: 'bg-gray-100 text-gray-600',
  FAULTY: 'bg-red-100 text-red-700',
  REPLACED: 'bg-yellow-100 text-yellow-700',
}

export default function MetersPage() {
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['meters', page, status],
    queryFn: () => api.get('/meters', { params: { page, status, limit: 20 } }).then(r => r.data),
  })

  const meters = data?.data || []
  const meta = data?.meta || {}

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Meters</h1>
        <p className="text-gray-500 text-sm">{meta.total || 0} total meters</p>
      </div>

      <div className="flex gap-3">
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
          <option value="">All Status</option>
          {['ACTIVE','INACTIVE','FAULTY','REPLACED'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50">
              {['Meter #', 'Type', 'Customer', 'Current Reading', 'Prev Reading', 'Installed', 'Status'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-gray-500 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7} className="text-center py-10"><Loader2 className="animate-spin mx-auto" size={20} /></td></tr>
            ) : meters.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">No meters found</td></tr>
            ) : meters.map((m: any) => (
              <tr key={m.id} className="border-t border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-xs">{m.meterNumber}</td>
                <td className="px-4 py-3 text-gray-600">{m.meterType}</td>
                <td className="px-4 py-3">{m.customer?.fullName}</td>
                <td className="px-4 py-3 font-medium">{Number(m.currentReading).toFixed(2)} m³</td>
                <td className="px-4 py-3 text-gray-500">{Number(m.previousReading).toFixed(2)} m³</td>
                <td className="px-4 py-3 text-gray-500">{formatDate(m.installationDate)}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${METER_STATUS_COLORS[m.status]}`}>
                    {m.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
