'use client'

import { useQuery } from '@tanstack/react-query'
import { useParams } from 'next/navigation'
import api from '@/lib/api'
import { formatCurrency, formatDate, BILL_STATUS_COLORS } from '@/lib/utils'
import { ArrowLeft, Loader2, Phone, MapPin, Gauge } from 'lucide-react'
import Link from 'next/link'

export default function CustomerDetailPage() {
  const { id } = useParams() as { id: string }

  const { data: customer, isLoading } = useQuery({
    queryKey: ['customer', id],
    queryFn: () => api.get(`/customers/${id}`).then(r => r.data),
  })

  const { data: history } = useQuery({
    queryKey: ['customer-history', id],
    queryFn: () => api.get(`/customers/${id}/history`).then(r => r.data),
  })

  if (isLoading) {
    return <div className="flex justify-center py-20"><Loader2 className="animate-spin" size={24} /></div>
  }

  if (!customer) return <div className="text-center py-20 text-gray-400">Customer not found</div>

  return (
    <div className="space-y-6">
      {/* Back */}
      <Link href="/dashboard/customers" className="flex items-center gap-2 text-sm text-blue-600 hover:underline">
        <ArrowLeft size={16} /> Back to Customers
      </Link>

      {/* Customer Info */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{customer.fullName}</h1>
            <p className="text-gray-500 text-sm font-mono">{customer.customerNumber}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            customer.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
          }`}>
            {customer.status}
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2 text-gray-600">
            <Phone size={14} />{customer.phone}
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <MapPin size={14} />{customer.address}
          </div>
          {customer.email && <div className="text-gray-600">📧 {customer.email}</div>}
        </div>
      </div>

      {/* Meters */}
      {customer.meters?.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Gauge size={16} /> Meters
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {customer.meters.map((m: any) => (
              <div key={m.id} className="p-3 bg-gray-50 rounded-lg text-sm">
                <p className="font-medium font-mono">{m.meterNumber}</p>
                <p className="text-gray-500">{m.meterType} · Installed {formatDate(m.installationDate)}</p>
                <p className="text-blue-600 font-medium mt-1">
                  Current: {Number(m.currentReading).toFixed(2)} m³
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Bills */}
      {history?.bills?.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900 mb-3">Bills</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left pb-2 text-gray-500">Bill #</th>
                <th className="text-left pb-2 text-gray-500">Total</th>
                <th className="text-left pb-2 text-gray-500">Paid</th>
                <th className="text-left pb-2 text-gray-500">Status</th>
                <th className="text-left pb-2 text-gray-500">Due</th>
              </tr>
            </thead>
            <tbody>
              {history.bills.map((b: any) => (
                <tr key={b.id} className="border-t border-gray-50">
                  <td className="py-2 font-mono text-xs">{b.billNumber}</td>
                  <td className="py-2">{formatCurrency(b.totalAmount)}</td>
                  <td className="py-2 text-green-600">{formatCurrency(b.paidAmount)}</td>
                  <td className="py-2">
                    <span className={`px-2 py-0.5 rounded text-xs ${BILL_STATUS_COLORS[b.status]}`}>{b.status}</span>
                  </td>
                  <td className="py-2 text-gray-500">{formatDate(b.dueDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
