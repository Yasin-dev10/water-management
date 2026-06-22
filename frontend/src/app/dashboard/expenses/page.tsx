'use client'

import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Loader2 } from 'lucide-react'

export default function ExpensesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => api.get('/expenses', { params: { limit: 50 } }).then(r => r.data),
  })

  const { data: summary } = useQuery({
    queryKey: ['expenses-summary'],
    queryFn: () => api.get('/expenses/summary').then(r => r.data),
  })

  const expenses = data?.data || []

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Expenses</h1>

      {/* Summary */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h2 className="font-semibold text-gray-900 mb-3">Year-to-Date Summary</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {summary?.summary?.map((s: any) => (
            <div key={s.category} className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500">{s.category}</p>
              <p className="font-bold text-gray-900">{formatCurrency(Number(s._sum?.amount || 0))}</p>
            </div>
          ))}
        </div>
        {summary && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <p className="text-sm font-medium text-gray-700">
              Total: <span className="text-gray-900">{formatCurrency(summary.total || 0)}</span>
            </p>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50">
              {['Category', 'Description', 'Amount', 'Date'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-gray-500 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={4} className="text-center py-10"><Loader2 className="animate-spin mx-auto" size={20} /></td></tr>
            ) : expenses.length === 0 ? (
              <tr><td colSpan={4} className="text-center py-10 text-gray-400">No expenses recorded</td></tr>
            ) : expenses.map((e: any) => (
              <tr key={e.id} className="border-t border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs">{e.category}</span>
                </td>
                <td className="px-4 py-3">{e.description}</td>
                <td className="px-4 py-3 font-medium text-red-600">{formatCurrency(e.amount)}</td>
                <td className="px-4 py-3 text-gray-500">{formatDate(e.expenseDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
