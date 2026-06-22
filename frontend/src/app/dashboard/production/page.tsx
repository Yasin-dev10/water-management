'use client'

import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import { formatDate } from '@/lib/utils'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Loader2 } from 'lucide-react'

export default function ProductionPage() {
  const year = new Date().getFullYear()

  const { data: stats } = useQuery({
    queryKey: ['production-stats', year],
    queryFn: () => api.get('/water-production/stats', { params: { year } }).then(r => r.data),
  })

  const { data, isLoading } = useQuery({
    queryKey: ['production'],
    queryFn: () => api.get('/water-production', { params: { limit: 31 } }).then(r => r.data),
  })

  const monthly = stats?.monthly || []
  const records = data?.data || []

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Water Production</h1>

      {monthly.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Monthly Production ({year})</h2>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" tickFormatter={m => `Month ${m}`} tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Area type="monotone" dataKey="totalProduced" stroke="#3b82f6" fill="#eff6ff" name="m³ Produced" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Daily Records</h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50">
              {['Date', 'Produced (m³)', 'Pump Hours', 'Fuel (L)', 'Electricity (kWh)', 'Notes'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-gray-500 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={6} className="text-center py-10"><Loader2 className="animate-spin mx-auto" size={20} /></td></tr>
            ) : records.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-10 text-gray-400">No records yet</td></tr>
            ) : records.map((r: any) => (
              <tr key={r.id} className="border-t border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{formatDate(r.recordDate)}</td>
                <td className="px-4 py-3">{Number(r.waterProduced).toFixed(2)}</td>
                <td className="px-4 py-3">{Number(r.pumpRunningHours).toFixed(1)} h</td>
                <td className="px-4 py-3">{r.fuelConsumption ? Number(r.fuelConsumption).toFixed(2) : '-'}</td>
                <td className="px-4 py-3">{r.electricityUsage ? Number(r.electricityUsage).toFixed(2) : '-'}</td>
                <td className="px-4 py-3 text-gray-500">{r.notes || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
