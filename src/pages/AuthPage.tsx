import { useState } from 'react'
import { Navigate, useLocation, useSearchParams, Link } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { LoginForm } from '@/features/auth/LoginForm'
import { RegisterForm } from '@/features/auth/RegisterForm'
import { useAuth } from '@/features/auth/useAuth'
import { BrandLogo } from '@/components/layout/BrandLogo'
import { Tabs, type TabOption } from '@/components/ui'

type AuthTab = 'login' | 'register'

const AUTH_TABS: readonly TabOption<AuthTab>[] = [
  { id: 'login', label: 'Masuk' },
  { id: 'register', label: 'Daftar' },
]

function getSafeRedirect(raw: string | null | undefined, fallback = '/trips'): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) {
    return fallback
  }
  return raw
}

export function AuthPage() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const [tab, setTab] = useState<AuthTab>('login')

  const stateFrom = (location.state as { from?: { pathname?: string; search?: string } } | null)?.from
  const statePath = stateFrom?.pathname
    ? `${stateFrom.pathname}${stateFrom.search ?? ''}`
    : null
  const redirectTarget = getSafeRedirect(searchParams.get('redirect') ?? statePath, '/trips')

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-primary-600" aria-label="Memuat..." />
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to={redirectTarget} replace />
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col justify-between font-sans text-ink-900">
      {/* Minimal Sticky Header */}
      <header className="sticky top-0 z-sticky w-full bg-surface/90 backdrop-blur-md border-b border-ink-200/80 h-16">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <Link to="/" className="group inline-flex items-center">
            <BrandLogo size="md" />
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-card hover:bg-surface-subtle border border-ink-200/90 text-xs sm:text-sm font-medium font-ui-round text-ink-700 hover:text-ink-900 shadow-xs transition-colors"
          >
            <ArrowLeft size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </header>

      {/* Main Centered Auth Card with Soft Pastel Halo Backdrop */}
      <main className="relative flex-1 flex items-center justify-center overflow-hidden py-12 px-4 sm:px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 -translate-x-[75%] w-[360px] h-[360px] rounded-full bg-pastel-sky/75 blur-3xl opacity-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/2 translate-x-[-10%] w-[340px] h-[340px] rounded-full bg-pastel-butter/80 blur-3xl opacity-80"
        />

        <div className="relative w-full max-w-md">
          <div className="text-center mb-6">
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink-900">
              {tab === 'login' ? 'Selamat datang kembali' : 'Mulai perjalananmu'}
            </h1>
            <p className="text-sm text-ink-500 mt-2">
              {tab === 'login'
                ? 'Masuk ke akun KotaU untuk menyusun rute dan menjelajah kota.'
                : 'Daftar gratis untuk menyimpan destinasi, membuat itinerary, dan berbagi cerita.'}
            </p>
          </div>

          <div className="rounded-[32px] bg-surface-card border border-ink-200/85 shadow-md p-6 sm:p-8">
            <Tabs
              tabs={AUTH_TABS}
              value={tab}
              onChange={setTab}
              variant="segmented"
              fullWidth
              ariaLabel="Pilih metode autentikasi"
              className="mb-6"
            />

            {tab === 'login' ? (
              <LoginForm onSwitchToRegister={() => setTab('register')} />
            ) : (
              <RegisterForm onSwitchToLogin={() => setTab('login')} />
            )}
          </div>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="w-full py-5 text-center text-xs text-ink-500 border-t border-ink-200/75 bg-surface-cream">
        © 2026 KotaU — Perencana Perjalanan & Eksplorasi Kota Indonesia
      </footer>
    </div>
  )
}
