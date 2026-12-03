import { useState } from 'react'
import { Navigate, useLocation, useSearchParams, Link } from 'react-router-dom'
import { ArrowLeft, Compass, Loader2 } from 'lucide-react'
import { LoginForm } from '@/features/auth/LoginForm'
import { RegisterForm } from '@/features/auth/RegisterForm'
import { useAuth } from '@/features/auth/useAuth'

type AuthTab = 'login' | 'register'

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
    <div className="min-h-screen bg-surface flex flex-col justify-between font-sans text-stone-900">
      {/* Minimal Header */}
      <header className="w-full bg-white/95 backdrop-blur-md border-b border-stone-200 h-16">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <span className="w-8 h-8 rounded-xl bg-primary-600 text-white flex items-center justify-center shadow-xs">
              <Compass size={18} strokeWidth={1.75} />
            </span>
            <span className="font-display font-semibold text-xl tracking-tight text-stone-900">
              KotaU
            </span>
          </Link>

          <Link
            to="/"
            className="text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors inline-flex items-center gap-1.5"
          >
            <ArrowLeft size={16} strokeWidth={1.75} />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </header>

      {/* Main Centered Auth Card */}
      <main className="flex-1 flex items-center justify-center py-10 px-4 sm:px-6">
        <div className="w-full max-w-md">
          <div className="text-center mb-6">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-stone-900">
              {tab === 'login' ? 'Selamat datang kembali' : 'Mulai perjalananmu'}
            </h1>
            <p className="text-sm text-stone-500 mt-2">
              {tab === 'login'
                ? 'Masuk ke akun KotaU untuk menyusun rute dan menjelajah kota.'
                : 'Daftar gratis untuk menyimpan destinasi, membuat itinerary, dan berbagi cerita.'}
            </p>
          </div>

          <div className="bg-surface-card border border-stone-200 rounded-2xl shadow-sm p-6 sm:p-7">
            {/* Segmented Toggle */}
            <div className="grid grid-cols-2 gap-1 bg-stone-100 p-1 rounded-xl mb-6">
              <button
                type="button"
                onClick={() => setTab('login')}
                className={`py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                  tab === 'login'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => setTab('register')}
                className={`py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                  tab === 'register'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                Daftar
              </button>
            </div>

            {tab === 'login' ? (
              <LoginForm onSwitchToRegister={() => setTab('register')} />
            ) : (
              <RegisterForm onSwitchToLogin={() => setTab('login')} />
            )}
          </div>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="w-full py-5 text-center text-xs text-stone-500 border-t border-stone-200 bg-surface-card">
        © 2026 KotaU — Perencana Perjalanan & Eksplorasi Kota Indonesia
      </footer>
    </div>
  )
}
