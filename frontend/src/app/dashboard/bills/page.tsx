'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import { formatCurrency, formatDate, BILL_STATUS_COLORS } from '@/lib/utils'
import { Search, Loader2, FileText } from 'lucide-react'

export default function BillsPage() {
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['bills', page, status],
    queryFn: () => api.get('/bills', { params: { page, status, limit: 20 } }).then(r => r.data),
  })

  const bills = data?.data || []
  const meta = data?.meta || {}

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bills</h1>
          <p className="text-gray-500 text-sm">{meta.total || 0} total bills</p>
        </div>
      </div>

      <div className="flex gap-3">
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
          <option value="">All Status</option>
          {['DRAFT','UNPAID','PARTIAL','PAID','OVERDUE'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50">
              {['Bill #', 'Customer', 'Meter', 'Period', 'Consumption', 'Total', 'Paid', 'Status', 'Due Date'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-gray-500 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={9} className="text-center py-10"><Loader2 className="animate-spin mx-auto" size={20} /></td></tr>
            ) : bills.length === 0 ? (
              <tr><td colSpan={9} className="text-center py-10 text-gray-400">No bills found</td></tr>
            ) : bills.map((b: any) => (
              <tr key={b.id} className="border-t border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-xs">{b.billNumber}</td>
                <td className="px-4 py-3">{b.customer?.fullName}</td>
                <td className="px-4 py-3 text-gray-500">{b.meter?.meterNumber}</td>
                <td className="px-4 py-3 text-gray-500 text-xs">
                  {formatDate(b.periodStart)} - {formatDate(b.periodEnd)}
                </td>
                <td className="px-4 py-3">{Number(b.consumption).toFixed(2)} m³</td>
                <td className="px-4 py-3 font-medium">{formatCurrency(b.totalAmount)}</td>
                <td className="px-4 py-3 text-green-600">{formatCurrency(b.paidAmount)}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${BILL_STATUS_COLORS[b.status]}`}>
                    {b.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500">{formatDate(b.dueDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {meta.totalPages > 1 && (
          <div className="flex justify-between items-center px-4 py-3 border-t">
            <p className="text-xs text-gray-500">Page {meta.page} of {meta.totalPages}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => p - 1)} disabled={!meta.hasPrev}
                className="px-3 py-1 text-xs border rounded disabled:opacity-40 hover:bg-gray-50">Previous</button>
              <button onClick={() => setPage(p => p + 1)} disabled={!meta.hasNext}
                className="px-3 py-1 text-xs border rounded disabled:opacity-40 hover:bg-gray-50">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
