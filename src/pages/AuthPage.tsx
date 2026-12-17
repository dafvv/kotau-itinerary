import { useState } from 'react'
import { Navigate, useLocation, useSearchParams, Link } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { LoginForm } from '@/features/auth/LoginForm'
import { RegisterForm } from '@/features/auth/RegisterForm'
import { useAuth } from '@/features/auth/useAuth'
import { BrandLogo, KotaUCrestMark } from '@/components/layout/BrandLogo'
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
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-primary-600" aria-label="Memuat..." />
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to={redirectTarget} replace />
  }

  return (
    <div className="min-h-screen bg-cream flex flex-col justify-between font-sans text-ink-900">
      {/* Minimal Sticky Header */}
      <header className="sticky top-0 z-sticky w-full bg-cream/95 backdrop-blur-md h-20">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <Link to="/" className="group inline-flex items-center">
            <BrandLogo size="md" />
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-[14px] bg-paper crest-hairline hover:bg-field text-sm font-extrabold font-display text-ink-800 hover:text-ink-900 transition-colors"
          >
            <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </header>

      {/* Main Centered Auth Card */}
      <main className="relative flex-1 flex items-center justify-center py-12 px-4 sm:px-6">
        <div className="relative w-full max-w-md">
          <div className="text-center mb-8">
            <KotaUCrestMark className="w-16 h-16 mx-auto mb-5" />
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl leading-[0.95] tracking-[-0.015em] text-ink-900">
              {tab === 'login' ? 'Selamat datang kembali' : 'Mulai perjalananmu'}
            </h1>
            <p className="text-base text-ink-600 mt-3 leading-relaxed">
              {tab === 'login'
                ? 'Masuk ke akun KotaU untuk menyusun rute dan menjelajah kota.'
                : 'Daftar gratis untuk menyimpan destinasi, membuat itinerary, dan berbagi cerita.'}
            </p>
          </div>

          <div className="rounded-[32px] bg-paper crest-hairline shadow-md p-7 sm:p-10">
            <Tabs
              tabs={AUTH_TABS}
              value={tab}
              onChange={setTab}
              variant="segmented"
              fullWidth
              ariaLabel="Pilih metode autentikasi"
              className="mb-7"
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
      <footer className="w-full py-6 text-center text-[13px] text-ink-500 border-t border-hairline bg-cream">
        © 2026 KotaU — Perencana Perjalanan & Eksplorasi Kota Indonesia
      </footer>
    </div>
  )
}
