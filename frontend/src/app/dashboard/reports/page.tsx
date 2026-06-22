'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import { formatCurrency } from '@/lib/utils'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function ReportsPage() {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const { data: revenue } = useQuery({
    queryKey: ['reports', 'revenue', from, to],
    queryFn: () => api.get('/reports/revenue', { params: { from, to } }).then(r => r.data),
  })

  const { data: collection } = useQuery({
    queryKey: ['reports', 'collection', from, to],
    queryFn: () => api.get('/reports/collections', { params: { from, to } }).then(r => r.data),
  })

  const byMethod = revenue?.byMethod ? Object.entries(revenue.byMethod).map(([name, value]) => ({ name, value })) : []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <p className="text-gray-500 text-sm">Financial and operational reports</p>
      </div>

      {/* Date Range Filter */}
      <div className="flex gap-3 bg-white border border-gray-200 p-4 rounded-xl">
        <div>
          <label className="block text-xs text-gray-500 mb-1">From</label>
          <input type="date" value={from} onChange={e => setFrom(e.target.value)}
            className="px-3 py-1.5 border border-gray-300 rounded text-sm" />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">To</label>
          <input type="date" value={to} onChange={e => setTo(e.target.value)}
            className="px-3 py-1.5 border border-gray-300 rounded text-sm" />
        </div>
      </div>

      {/* Collection Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Billed', value: formatCurrency(collection?.totalBilled || 0) },
          { label: 'Total Collected', value: formatCurrency(collection?.totalCollected || 0) },
          { label: 'Total Revenue', value: formatCurrency(revenue?.totalRevenue || 0) },
          { label: 'Collection Rate', value: `${collection?.collectionRate || 0}%` },
        ].map(s => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-5">
            <p className="text-sm text-gray-500 mb-1">{s.label}</p>
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Revenue by Payment Method */}
      {byMethod.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Revenue by Payment Method</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={byMethod}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v: any) => formatCurrency(v)} />
              <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Bills by Status */}
      {collection?.billsByStatus && (
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Bills by Status</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left px-4 py-2 text-gray-500">Status</th>
                  <th className="text-right px-4 py-2 text-gray-500">Count</th>
                  <th className="text-right px-4 py-2 text-gray-500">Total Amount</th>
                </tr>
              </thead>
              <tbody>
                {collection.billsByStatus.map((s: any) => (
                  <tr key={s.status} className="border-t">
                    <td className="px-4 py-2">{s.status}</td>
                    <td className="px-4 py-2 text-right">{s._count}</td>
                    <td className="px-4 py-2 text-right">{formatCurrency(s._sum?.totalAmount || 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
