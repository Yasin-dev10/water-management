'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { login } from '@/lib/auth'
import { Eye, EyeOff, Loader2, Droplets, ShieldCheck } from 'lucide-react'

const loginSchema = z.object({
  email:    z.string().email('Valid email required'),
  password: z.string().min(1, 'Password is required'),
})
type LoginForm = z.infer<typeof loginSchema>

const DEMO_USERS = [
  { role: 'Super Admin',   email: 'superadmin@system.com',  pass: 'SuperAdmin@123',  color: 'from-violet-500 to-purple-600' },
  { role: 'Tenant Admin',  email: 'admin@demowater.com',    pass: 'TenantAdmin@123', color: 'from-blue-500 to-blue-600' },
  { role: 'Cashier',       email: 'cashier@demowater.com',  pass: 'Staff@123',       color: 'from-emerald-500 to-teal-600' },
]

export default function LoginPage() {
  const router = useRouter()
  const [showPwd, setShowPwd] = useState(false)
  const [error, setError]   = useState('')

  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginForm) => {
    setError('')
    try {
      const res = await login(data)
      router.push(res.user.role === 'SUPER_ADMIN' ? '/super-admin' : '/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed. Please try again.')
    }
  }

  const fillDemo = (email: string, pass: string) => {
    setValue('email', email)
    setValue('password', pass)
  }

  return (
    <div className="min-h-screen flex bg-slate-900">

      {/* ── Left Panel (branding) ─────────────────── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-blue-800 to-cyan-900" />

        {/* Animated blobs */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-400/20 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-400/15 rounded-full blur-3xl animate-pulse-slow [animation-delay:1.5s]" />
          <div className="absolute top-1/2 left-1/2 w-48 h-48 bg-blue-300/10 rounded-full blur-2xl animate-pulse-slow [animation-delay:0.8s]" />
        </div>

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px),
                              linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 backdrop-blur p-2.5 rounded-2xl border border-white/30">
              <Droplets className="h-7 w-7 text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-lg leading-tight">AquaManage</p>
              <p className="text-blue-200 text-xs">Multi-Tenant Water Platform</p>
            </div>
          </div>

          <div>
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-blue-100 text-sm mb-6">
              <ShieldCheck size={14} />
              Enterprise Grade Platform
            </div>
            <h1 className="text-5xl font-extrabold text-white leading-tight mb-4">
              Manage Water<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-300">
                Operations
              </span>
            </h1>
            <p className="text-blue-200 text-lg leading-relaxed max-w-sm">
              Complete water well management — billing, meter readings, payments & analytics in one platform.
            </p>

            {/* Stats row */}
            <div className="flex gap-6 mt-10">
              {[
                { value: '500+', label: 'Companies' },
                { value: '50K+', label: 'Customers' },
                { value: '99.9%', label: 'Uptime' },
              ].map(s => (
                <div key={s.label}>
                  <p className="text-2xl font-bold text-white">{s.value}</p>
                  <p className="text-blue-300 text-sm">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-blue-400 text-sm">
            © {new Date().getFullYear()} AquaManage. All rights reserved.
          </p>
        </div>
      </div>

      {/* ── Right Panel (form) ───────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 lg:p-12 bg-slate-50">

        {/* Mobile logo */}
        <div className="flex lg:hidden items-center gap-2 mb-8">
          <div className="bg-blue-600 p-2 rounded-xl">
            <Droplets className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-bold text-slate-900">AquaManage</span>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900">Welcome back</h2>
            <p className="text-slate-500 mt-1 text-sm">Sign in to your account to continue</p>
          </div>

          {/* Error alert */}
          {error && (
            <div className="mb-5 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3">
              <span className="text-red-500 text-lg leading-none mt-0.5">⚠</span>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label">Email address</label>
              <input
                {...register('email')}
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                className="input"
              />
              {errors.email && <p className="mt-1.5 text-xs text-red-500">{errors.email.message}</p>}
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPwd ? 'text' : 'password'}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="input pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                >
                  {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && <p className="mt-1.5 text-xs text-red-500">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full mt-2 py-3 text-base"
            >
              {isSubmitting ? (
                <><Loader2 size={18} className="animate-spin" /> Signing in...</>
              ) : 'Sign In'}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs text-slate-400 bg-slate-50 px-3 w-fit mx-auto">
              Quick Demo Access
            </div>
          </div>

          {/* Demo cards */}
          <div className="space-y-2">
            {DEMO_USERS.map(u => (
              <button
                key={u.role}
                type="button"
                onClick={() => fillDemo(u.email, u.pass)}
                className="w-full flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/50 transition-all duration-150 text-left group"
              >
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${u.color} flex-shrink-0 flex items-center justify-center text-white text-xs font-bold shadow-sm`}>
                  {u.role[0]}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-700 group-hover:text-blue-700">{u.role}</p>
                  <p className="text-xs text-slate-400 truncate">{u.email}</p>
                </div>
                <span className="ml-auto text-xs text-slate-300 group-hover:text-blue-400">→</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
