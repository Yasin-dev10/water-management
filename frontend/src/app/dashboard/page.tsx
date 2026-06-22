'use client'

import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import { isAuthenticated } from '@/lib/auth'
import {
  Users, Gauge, DollarSign, AlertCircle,
  Droplets, TrendingDown, FileText, MessageSquare,
  ArrowUpRight, ArrowDownRight,
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts'

const STAT_CARDS = [
  {
    key: 'totalCustomers',
    label: 'Total Customers',
    sub: (s: any) => `${s.activeCustomers ?? 0} active`,
    icon: Users,
    color: 'blue',
    gradient: 'from-blue-500 to-blue-600',
    bg: 'bg-blue-50',
    text: 'text-blue-600',
    trend: '+12%',
    up: true,
  },
  {
    key: 'totalMeters',
    label: 'Active Meters',
    sub: () => 'All operational',
    icon: Gauge,
    color: 'emerald',
    gradient: 'from-emerald-500 to-teal-600',
    bg: 'bg-emerald-50',
    text: 'text-emerald-600',
    trend: '+3%',
    up: true,
  },
  {
    key: 'monthlyRevenue',
    label: 'Monthly Revenue',
    sub: (s: any) => `Annual: ${formatCurrency(s.yearlyRevenue ?? 0)}`,
    icon: DollarSign,
    color: 'violet',
    gradient: 'from-violet-500 to-purple-600',
    bg: 'bg-violet-50',
    text: 'text-violet-600',
    trend: '+8%',
    up: true,
    currency: true,
  },
  {
    key: 'outstandingAmount',
    label: 'Outstanding Bills',
    sub: (s: any) => `${s.overdueCount ?? 0} overdue`,
    icon: AlertCircle,
    color: 'amber',
    gradient: 'from-amber-500 to-orange-500',
    bg: 'bg-amber-50',
    text: 'text-amber-600',
    trend: '-5%',
    up: false,
    currency: true,
  },
  {
    key: 'openComplaints',
    label: 'Open Complaints',
    sub: () => 'Needs attention',
    icon: MessageSquare,
    color: 'rose',
    gradient: 'from-rose-500 to-pink-600',
    bg: 'bg-rose-50',
    text: 'text-rose-600',
    trend: '-2',
    up: false,
  },
  {
    key: 'monthlyExpenses',
    label: 'Monthly Expenses',
    sub: () => 'This month',
    icon: TrendingDown,
    color: 'slate',
    gradient: 'from-slate-500 to-slate-600',
    bg: 'bg-slate-100',
    text: 'text-slate-600',
    trend: '+1%',
    up: false,
    currency: true,
  },
  {
    key: 'totalProducedThisMonth',
    label: 'Water Produced',
    sub: () => 'This month (m³)',
    icon: Droplets,
    color: 'cyan',
    gradient: 'from-cyan-500 to-blue-500',
    bg: 'bg-cyan-50',
    text: 'text-cyan-600',
    trend: '+6%',
    up: true,
  },
  {
    key: 'overdueCount',
    label: 'Overdue Bills',
    sub: () => 'Immediate action',
    icon: FileText,
    color: 'red',
    gradient: 'from-red-500 to-rose-600',
    bg: 'bg-red-50',
    text: 'text-red-600',
    trend: '-3',
    up: false,
  },
]

function StatCard({ stat, value }: { stat: typeof STAT_CARDS[0]; value: any }) {
  const Icon = stat.icon
  const displayValue = stat.currency
    ? formatCurrency(value ?? 0)
    : stat.key === 'totalProducedThisMonth'
    ? `${(value ?? 0).toLocaleString()} m³`
    : (value ?? 0).toLocaleString()

  return (
    <div className="card p-5 animate-in">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2.5 rounded-xl ${stat.bg}`}>
          <Icon className={`h-5 w-5 ${stat.text}`} />
        </div>
        <span className={`inline-flex items-center gap-0.5 text-xs font-medium px-2 py-0.5 rounded-full ${
          stat.up
            ? 'bg-emerald-50 text-emerald-600'
            : 'bg-red-50 text-red-500'
        }`}>
          {stat.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {stat.trend}
        </span>
      </div>
      <p className="text-2xl font-bold text-slate-900 mb-1 tabular-nums">{displayValue}</p>
      <p className="text-sm font-medium text-slate-600">{stat.label}</p>
      <p className="text-xs text-slate-400 mt-0.5">{stat.sub({ })}</p>
    </div>
  )
}

const METHOD_COLORS: Record<string, string> = {
  CASH: 'badge-gray',
  EVC_PLUS: 'badge-blue',
  ZAAD: 'badge-green',
  SAHAL: 'badge-purple',
  BANK_TRANSFER: 'badge-yellow',
}

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'tenant'],
    queryFn: () => api.get('/dashboard/tenant').then(r => r.data),
    enabled: isAuthenticated(),
    retry: false,
  })

  const stats = data?.stats ?? {}
  const recentPayments: any[] = data?.recentPayments ?? []
  const chartData: any[] = data?.monthlyRevenueChart ?? []

  // Transform chart data
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const formattedChart = chartData.map((d: any) => ({
    month: monthNames[Number(d.month) - 1] ?? d.month,
    revenue: Number(d.total ?? 0),
  }))

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array(8).fill(0).map((_, i) => (
            <div key={i} className="card p-5 h-32">
              <div className="w-10 h-10 bg-slate-100 rounded-xl mb-3" />
              <div className="h-6 bg-slate-100 rounded w-2/3 mb-1" />
              <div className="h-3 bg-slate-100 rounded w-1/2" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-in">
      {/* Page header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Operations overview for today</p>
        </div>
        <div className="text-xs text-slate-400 bg-white border border-slate-200 px-3 py-1.5 rounded-xl">
          {new Date().toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map(s => (
          <StatCard key={s.key} stat={s} value={stats[s.key]} />
        ))}
      </div>

      {/* Charts + Table row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Revenue Trend</h3>
              <p className="text-xs text-slate-400 mt-0.5">Last 6 months</p>
            </div>
            <span className="badge badge-blue">Monthly</span>
          </div>
          {formattedChart.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={formattedChart} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: 12 }}
                  formatter={(v: any) => [formatCurrency(v), 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2.5} fill="url(#revenueGrad)" dot={{ fill: '#3b82f6', r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state h-[220px]">
              <Droplets size={32} className="text-slate-200" />
              <p>No revenue data yet</p>
            </div>
          )}
        </div>

        {/* Quick stats sidebar */}
        <div className="card p-5 space-y-4">
          <h3 className="text-base font-semibold text-slate-900">Quick Overview</h3>
          {[
            { label: 'Collection Rate', value: stats.monthlyRevenue && stats.outstandingAmount
                ? `${Math.min(100, Math.round((stats.monthlyRevenue / (stats.monthlyRevenue + stats.outstandingAmount)) * 100))}%`
                : '—', color: 'bg-emerald-500', width: '75%' },
            { label: 'Active Customers', value: `${stats.activeCustomers ?? 0} / ${stats.totalCustomers ?? 0}`, color: 'bg-blue-500', width: '85%' },
            { label: 'Bills Outstanding', value: formatCurrency(stats.outstandingAmount ?? 0), color: 'bg-amber-500', width: '40%' },
          ].map(item => (
            <div key={item.label}>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-slate-600 font-medium">{item.label}</span>
                <span className="text-slate-900 font-semibold">{item.value}</span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-full ${item.color} rounded-full`} style={{ width: item.width }} />
              </div>
            </div>
          ))}

          <div className="pt-2 border-t border-slate-100 space-y-3 mt-2">
            {[
              { label: 'Yearly Revenue', value: formatCurrency(stats.yearlyRevenue ?? 0), icon: '📈' },
              { label: 'Monthly Expenses', value: formatCurrency(stats.monthlyExpenses ?? 0), icon: '💸' },
              { label: 'Open Complaints', value: stats.openComplaints ?? 0, icon: '🔔' },
            ].map(i => (
              <div key={i.label} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-slate-500">
                  <span>{i.icon}</span>{i.label}
                </span>
                <span className="text-sm font-semibold text-slate-800">{i.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Payments */}
      <div className="table-wrapper">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            <h3 className="font-semibold text-slate-900">Recent Payments</h3>
            <p className="text-xs text-slate-400 mt-0.5">Latest transactions</p>
          </div>
          <span className="badge badge-blue">{recentPayments.length} records</span>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Receipt #</th>
              <th>Customer</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {recentPayments.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <div className="empty-state py-10">
                    <DollarSign size={28} className="text-slate-200" />
                    <p>No payments yet</p>
                  </div>
                </td>
              </tr>
            ) : recentPayments.map((p: any) => (
              <tr key={p.id}>
                <td>
                  <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                    {p.receiptNumber}
                  </span>
                </td>
                <td>
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
                      {p.customer?.fullName?.[0] ?? '?'}
                    </div>
                    <span className="font-medium text-slate-800">{p.customer?.fullName}</span>
                  </div>
                </td>
                <td>
                  <span className="font-semibold text-emerald-600">{formatCurrency(p.amount)}</span>
                </td>
                <td>
                  <span className={METHOD_COLORS[p.method] ?? 'badge-gray'}>
                    {p.method?.replace('_', ' ')}
                  </span>
                </td>
                <td className="text-slate-500">{formatDateTime(p.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
