'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Users, Gauge, FileText, CreditCard,
  MessageSquare, Wrench, Droplets, Package, DollarSign,
  BarChart3, Settings, LogOut, Building2, ChevronLeft,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/lib/hooks/useAuth'
import { logout } from '@/lib/auth'

const tenantNav = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/customers', label: 'Customers', icon: Users },
  { href: '/dashboard/meters', label: 'Meters', icon: Gauge },
  { href: '/dashboard/readings', label: 'Readings', icon: FileText },
  { href: '/dashboard/bills', label: 'Bills', icon: FileText },
  { href: '/dashboard/payments', label: 'Payments', icon: CreditCard },
  { href: '/dashboard/complaints', label: 'Complaints', icon: MessageSquare },
  { href: '/dashboard/maintenance', label: 'Maintenance', icon: Wrench },
  { href: '/dashboard/production', label: 'Production', icon: Droplets },
  { href: '/dashboard/inventory', label: 'Inventory', icon: Package },
  { href: '/dashboard/expenses', label: 'Expenses', icon: DollarSign },
  { href: '/dashboard/reports', label: 'Reports', icon: BarChart3 },
  { href: '/dashboard/users', label: 'Staff', icon: Users },
]

const superAdminNav = [
  { href: '/super-admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/super-admin/tenants', label: 'Water Companies', icon: Building2 },
  { href: '/super-admin/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { href: '/super-admin/reports', label: 'Reports', icon: BarChart3 },
  { href: '/super-admin/settings', label: 'Settings', icon: Settings },
]

interface SidebarProps {
  collapsed?: boolean
  onCollapse?: (v: boolean) => void
}

export function Sidebar({ collapsed, onCollapse }: SidebarProps) {
  const pathname = usePathname()
  const { user, isSuperAdmin } = useAuth()
  const navItems = isSuperAdmin ? superAdminNav : tenantNav

  return (
    <aside
      className={cn(
        'flex flex-col min-h-screen transition-all duration-300 ease-in-out flex-shrink-0',
        'bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800',
        'border-r border-slate-700/50',
        collapsed ? 'w-[70px]' : 'w-64'
      )}
    >
      {/* ── Header ── */}
      <div className={cn(
        'flex items-center border-b border-slate-700/50 h-16',
        collapsed ? 'justify-center px-3' : 'justify-between px-4'
      )}>
        {!collapsed && (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex-shrink-0 bg-gradient-to-br from-blue-400 to-blue-600 p-1.5 rounded-lg shadow-lg shadow-blue-500/30">
              <Droplets className="h-5 w-5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-white text-sm truncate leading-tight">
                {isSuperAdmin ? 'Super Admin' : user?.tenant?.name || 'Water Mgmt'}
              </p>
              <p className="text-[10px] text-slate-400 truncate">
                {isSuperAdmin ? 'System Administrator' : 'Management Portal'}
              </p>
            </div>
          </div>
        )}

        {collapsed && (
          <div className="bg-gradient-to-br from-blue-400 to-blue-600 p-1.5 rounded-lg shadow-lg shadow-blue-500/30">
            <Droplets className="h-5 w-5 text-white" />
          </div>
        )}

        <button
          onClick={() => onCollapse?.(!collapsed)}
          className={cn(
            'p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/60 transition-all duration-200',
            collapsed && 'hidden'
          )}
          aria-label="Toggle sidebar"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 py-3 px-2 overflow-y-auto scrollbar-thin space-y-0.5">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isExact = pathname === href
          const isChild = !isExact && pathname.startsWith(href + '/')
          const active = isExact || isChild

          return (
            <Link
              key={href}
              href={href}
              title={collapsed ? label : undefined}
              className={cn(
                'flex items-center gap-3 rounded-xl transition-all duration-150 group relative',
                collapsed ? 'justify-center p-2.5' : 'px-3 py-2.5',
                active
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700/60'
              )}
            >
              {/* Active indicator */}
              {active && !collapsed && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-white rounded-r-full" />
              )}

              <Icon className={cn(
                'flex-shrink-0 transition-transform duration-150',
                collapsed ? 'h-5 w-5' : 'h-4 w-4',
                active ? 'text-white' : 'group-hover:scale-110'
              )} />

              {!collapsed && (
                <span className="text-sm font-medium truncate">{label}</span>
              )}

              {/* Tooltip when collapsed */}
              {collapsed && (
                <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-800 text-white text-xs rounded-lg shadow-xl border border-slate-600/50 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none z-50">
                  {label}
                  <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-800" />
                </div>
              )}
            </Link>
          )
        })}
      </nav>

      {/* ── Footer ── */}
      <div className="border-t border-slate-700/50 p-3 space-y-2">
        {/* User info */}
        {!collapsed && user && (
          <div className="flex items-center gap-2.5 px-1 py-1">
            <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xs font-bold shadow">
              {user.fullName?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">{user.fullName}</p>
              <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
            </div>
          </div>
        )}

        {/* Logout */}
        <button
          onClick={logout}
          className={cn(
            'flex items-center gap-2.5 w-full rounded-xl transition-all duration-150 text-slate-400 hover:text-white hover:bg-red-500/20 group',
            collapsed ? 'justify-center p-2.5' : 'px-3 py-2.5'
          )}
          title={collapsed ? 'Sign Out' : undefined}
        >
          <LogOut className="h-4 w-4 flex-shrink-0 group-hover:text-red-400 transition-colors" />
          {!collapsed && <span className="text-sm font-medium group-hover:text-red-300">Sign Out</span>}
        </button>
      </div>
    </aside>
  )
}
