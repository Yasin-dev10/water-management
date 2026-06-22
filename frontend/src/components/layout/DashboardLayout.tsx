'use client'

import { useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Sidebar } from './Sidebar'
import { Bell, Menu, Search, ChevronRight } from 'lucide-react'
import { useAuth } from '@/lib/hooks/useAuth'
import { isAuthenticated } from '@/lib/auth'

// Breadcrumb map
const ROUTE_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  customers: 'Customers',
  meters: 'Meters',
  readings: 'Meter Readings',
  bills: 'Bills',
  payments: 'Payments',
  complaints: 'Complaints',
  maintenance: 'Maintenance',
  production: 'Water Production',
  inventory: 'Inventory',
  expenses: 'Expenses',
  reports: 'Reports',
  users: 'Staff',
  'super-admin': 'Super Admin',
  tenants: 'Water Companies',
  subscriptions: 'Subscriptions',
  settings: 'Settings',
}

function Breadcrumb() {
  const pathname = usePathname()
  const segments = pathname.split('/').filter(Boolean)

  return (
    <nav className="flex items-center gap-1 text-sm text-gray-500">
      {segments.map((seg, i) => {
        const label = ROUTE_LABELS[seg] || seg
        const isLast = i === segments.length - 1
        return (
          <span key={seg} className="flex items-center gap-1">
            {i > 0 && <ChevronRight size={14} className="text-gray-300" />}
            <span className={isLast ? 'text-gray-800 font-semibold' : 'hover:text-gray-700'}>
              {label}
            </span>
          </span>
        )
      })}
    </nav>
  )
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { user, isLoading } = useAuth()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    if (!isAuthenticated()) router.push('/login')
  }, [router])

  // Render the full shell immediately on both server and client to avoid
  // hydration mismatch. Show a loading overlay on top while auth resolves.
  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Loading overlay — shown until auth resolves, avoids hydration mismatch */}
      {(!mounted || isLoading) && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-gray-50">
          <div className="relative">
            <div className="w-10 h-10 rounded-full border-2 border-blue-100" />
            <div className="absolute inset-0 w-10 h-10 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
          </div>
          <p className="mt-3 text-sm text-gray-400">Loading...</p>
        </div>
      )}
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Desktop Sidebar */}
      <div className="hidden md:flex">
        <Sidebar collapsed={collapsed} onCollapse={setCollapsed} />
      </div>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-y-0 left-0 z-30 md:hidden">
          <Sidebar onCollapse={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* ── Top Bar ── */}
        <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200/80 px-4 md:px-6 h-14 flex items-center gap-4 flex-shrink-0 sticky top-0 z-10">
          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-xl hover:bg-gray-100 text-gray-600 transition-colors"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>

          {/* Breadcrumb */}
          <div className="hidden sm:flex">
            <Breadcrumb />
          </div>

          <div className="flex-1" />

          {/* Search */}
          <div className="hidden md:flex items-center gap-2 bg-gray-100 rounded-xl px-3 py-2 text-sm text-gray-400 w-48 cursor-pointer hover:bg-gray-200 transition-colors">
            <Search size={14} />
            <span>Search...</span>
          </div>

          {/* Notifications */}
          <button className="relative p-2 rounded-xl hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors" aria-label="Notifications">
            <Bell size={18} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full" />
          </button>

          {/* User avatar */}
          <div className="flex items-center gap-2.5 pl-2 border-l border-gray-200">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm font-bold shadow-sm shadow-blue-200">
              {user?.fullName?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="hidden md:block">
              <p className="text-xs font-semibold text-gray-800 leading-tight">{user?.fullName}</p>
              <p className="text-[10px] text-gray-400 leading-tight capitalize">{user?.role?.replace('_', ' ')}</p>
            </div>
          </div>
        </header>

        {/* ── Page Content ── */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 scrollbar-thin">
          {children}
        </main>
      </div>
    </div>
  )
}
