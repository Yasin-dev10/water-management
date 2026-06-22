'use client'

import { useState, useCallback, createContext, useContext } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Toast {
  id: string
  title: string
  description?: string
  variant?: 'default' | 'destructive'
}

const ToastContext = createContext<{
  addToast: (t: Omit<Toast, 'id'>) => void
} | null>(null)

export function useToast() {
  const ctx = useContext(ToastContext)
  const addToast = ctx?.addToast || (() => {})
  return { toast: addToast }
}

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = useCallback((t: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).slice(2)
    setToasts(prev => [...prev, { ...t, id }])
    setTimeout(() => setToasts(prev => prev.filter(x => x.id !== id)), 4000)
  }, [])

  return (
    <ToastContext.Provider value={{ addToast }}>
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={cn(
              'flex items-start gap-3 p-4 rounded-xl shadow-lg border',
              toast.variant === 'destructive'
                ? 'bg-red-50 border-red-200 text-red-800'
                : 'bg-white border-gray-200 text-gray-900'
            )}
          >
            <div className="flex-1">
              <p className="font-medium text-sm">{toast.title}</p>
              {toast.description && <p className="text-xs text-gray-500 mt-0.5">{toast.description}</p>}
            </div>
            <button
              onClick={() => setToasts(prev => prev.filter(x => x.id !== toast.id))}
              className="text-gray-400 hover:text-gray-600"
              aria-label="Close notification"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
