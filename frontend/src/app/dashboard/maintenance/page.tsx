'use client'

import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import { formatDate } from '@/lib/utils'
import { Loader2 } from 'lucide-react'

const STATUS_COLORS: Record<string, string> = {
  SCHEDULED: 'bg-blue-100 text-blue-700',
  IN_PROGRESS: 'bg-yellow-100 text-yellow-700',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-gray-100 text-gray-600',
}

export default function MaintenancePage() {
  const { data, isLoading } = useQuery({
    queryKey: ['maintenance'],
    queryFn: () => api.get('/maintenance', { params: { limit: 50 } }).then(r => r.data),
  })

  const records = data?.data || []

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Maintenance</h1>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50">
              {['Title', 'Asset', 'Type', 'Assigned', 'Scheduled', 'Cost', 'Status'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-gray-500 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7} className="text-center py-10"><Loader2 className="animate-spin mx-auto" size={20} /></td></tr>
            ) : records.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">No maintenance records</td></tr>
            ) : records.map((r: any) => (
              <tr key={r.id} className="border-t border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{r.title}</td>
                <td className="px-4 py-3">{r.assetName}</td>
                <td className="px-4 py-3 text-gray-500">{r.assetType}</td>
                <td className="px-4 py-3 text-gray-500">{r.assignedTo || '-'}</td>
                <td className="px-4 py-3 text-gray-500">{formatDate(r.scheduledDate)}</td>
                <td className="px-4 py-3">{r.cost ? `$${r.cost}` : '-'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[r.status]}`}>
                    {r.status}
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
