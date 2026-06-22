'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import { formatDateTime } from '@/lib/utils'
import { Plus, Loader2 } from 'lucide-react'

export default function ReadingsPage() {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ meterId: '', readingValue: '', readingDate: '', notes: '' })
  const [formError, setFormError] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['readings', page],
    queryFn: () => api.get('/meter-readings', { params: { page, limit: 20 } }).then(r => r.data),
  })

  const { data: metersData } = useQuery({
    queryKey: ['meters-list'],
    queryFn: () => api.get('/meters', { params: { status: 'ACTIVE', limit: 200 } }).then(r => r.data),
  })

  const createMutation = useMutation({
    mutationFn: (d: any) => api.post('/meter-readings', d),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['readings'] })
      setShowForm(false)
      setForm({ meterId: '', readingValue: '', readingDate: '', notes: '' })
    },
    onError: (err: any) => setFormError(err.response?.data?.error || 'Failed'),
  })

  const readings = data?.data || []
  const meters = metersData?.data || []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meter Readings</h1>
          <p className="text-gray-500 text-sm">Capture and track meter readings</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
          <Plus size={16} /> Add Reading
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50">
              {['Meter #', 'Customer', 'Reading', 'Date', 'Notes'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-gray-500 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={5} className="text-center py-10"><Loader2 className="animate-spin mx-auto" size={20} /></td></tr>
            ) : readings.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-10 text-gray-400">No readings yet</td></tr>
            ) : readings.map((r: any) => (
              <tr key={r.id} className="border-t border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-xs">{r.meter?.meterNumber}</td>
                <td className="px-4 py-3">{r.meter?.customer?.fullName}</td>
                <td className="px-4 py-3 font-medium">{Number(r.readingValue).toFixed(2)} m³</td>
                <td className="px-4 py-3 text-gray-500">{formatDateTime(r.readingDate)}</td>
                <td className="px-4 py-3 text-gray-500">{r.notes || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold mb-4">Add Meter Reading</h2>
            {formError && <div className="mb-3 p-3 bg-red-50 text-red-700 text-sm rounded">{formError}</div>}
            <form onSubmit={e => { e.preventDefault(); createMutation.mutate(form) }} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Meter *</label>
                <select value={form.meterId} onChange={e => setForm({ ...form, meterId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option value="">Select meter...</option>
                  {meters.map((m: any) => (
                    <option key={m.id} value={m.id}>{m.meterNumber} - {m.customer?.fullName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reading Value *</label>
                <input value={form.readingValue} onChange={e => setForm({ ...form, readingValue: e.target.value })}
                  type="number" step="0.01" placeholder="0.00"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reading Date *</label>
                <input value={form.readingDate} onChange={e => setForm({ ...form, readingDate: e.target.value })}
                  type="datetime-local"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
                  placeholder="Optional"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={createMutation.isPending}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 disabled:opacity-60">
                  {createMutation.isPending ? 'Saving...' : 'Save Reading'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
