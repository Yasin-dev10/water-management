'use client'

import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import { Loader2, AlertTriangle } from 'lucide-react'

export default function InventoryPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['inventory'],
    queryFn: () => api.get('/inventory', { params: { limit: 50 } }).then(r => r.data),
  })

  const items = data?.data || []

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50">
              {['Item Name', 'Category', 'Unit', 'Current Stock', 'Reorder Level', 'Unit Cost', 'Alert'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-gray-500 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7} className="text-center py-10"><Loader2 className="animate-spin mx-auto" size={20} /></td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">No inventory items</td></tr>
            ) : items.map((item: any) => {
              const lowStock = Number(item.currentStock) <= Number(item.reorderLevel)
              return (
                <tr key={item.id} className={`border-t border-gray-50 hover:bg-gray-50 ${lowStock ? 'bg-red-50' : ''}`}>
                  <td className="px-4 py-3 font-medium">{item.itemName}</td>
                  <td className="px-4 py-3 text-gray-500">{item.category}</td>
                  <td className="px-4 py-3 text-gray-500">{item.unit}</td>
                  <td className="px-4 py-3 font-medium">{Number(item.currentStock).toFixed(2)}</td>
                  <td className="px-4 py-3 text-gray-500">{Number(item.reorderLevel).toFixed(2)}</td>
                  <td className="px-4 py-3">{item.unitCost ? `$${item.unitCost}` : '-'}</td>
                  <td className="px-4 py-3">
                    {lowStock && (
                      <span className="flex items-center gap-1 text-xs text-red-600">
                        <AlertTriangle size={12} /> Low Stock
                      </span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
