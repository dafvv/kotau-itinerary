import { useState } from 'react'
import { Navigate, useLocation, Link } from 'react-router-dom'
import { LoginForm } from '@/features/auth/LoginForm'
import { RegisterForm } from '@/features/auth/RegisterForm'
import { useAuth } from '@/features/auth/useAuth'

type AuthTab = 'login' | 'register'

export function AuthPage() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()
  const [tab, setTab] = useState<AuthTab>('login')

  // Redirect destination after login, default to dashboard
  const from = (location.state as { from?: Location })?.from?.pathname ?? '/dashboard'

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F0F0F0] flex items-center justify-center">
        <div
          className="h-8 w-8 animate-spin border-4 border-neutral-900 border-t-transparent"
          role="status"
          aria-label="Memuat..."
        />
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to={from} replace />
  }

  return (
    <div className="min-h-screen bg-[#F0F0F0] flex flex-col justify-between font-sans text-neutral-900">
      {/* Top Navbar */}
      <header className="w-full bg-white border-b-4 border-neutral-900 h-[76px]">
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-8 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-1.5 px-3 py-1 bg-bauhaus-blue text-white border-2 border-neutral-900 shadow-hard hover:translate-x-[1px] hover:translate-y-[1px] transition-all"
          >
            <span className="w-2.5 h-2.5 bg-bauhaus-yellow border border-neutral-900" />
            <span className="font-display font-black text-xl tracking-tighter uppercase">
              KotaU
            </span>
          </Link>
          <Link
            to="/"
            className="text-xs font-black uppercase tracking-wider text-neutral-900 hover:text-bauhaus-red transition-colors flex items-center gap-1.5"
          >
            <span>← Kembali ke Beranda</span>
          </Link>
        </div>
      </header>

      {/* Main Auth Container */}
      <main className="flex-1 flex items-center justify-center py-12 px-4 md:py-16 md:px-6 lg:py-24 lg:px-8">
        <div className="w-full max-w-[460px]">
          {/* Brand Heading */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 mb-2">
              <span className="w-3 h-3 bg-bauhaus-blue border border-neutral-900" />
              <span className="w-3 h-3 bg-bauhaus-yellow border border-neutral-900" />
              <span className="w-3 h-3 bg-bauhaus-red border border-neutral-900 rounded-full" />
            </div>
            <h1 className="font-display font-black text-3xl sm:text-4xl text-neutral-900 uppercase tracking-tight leading-tight">
              Selamat Datang di <span className="text-bauhaus-blue">KotaU</span>
            </h1>
            <p className="text-xs font-bold text-neutral-600 uppercase tracking-wider mt-2">
              {tab === 'login'
                ? 'Masuk ke akun Anda dan lanjutkan perencanaan perjalanan.'
                : 'Bergabunglah dengan komunitas traveler & mitra lokal se-Indonesia.'}
            </p>
          </div>

          {/* Geometric Auth Card */}
          <div className="bg-white border-2 border-neutral-900 shadow-hard p-6 sm:p-8 rounded-none">
            {/* Mode Switcher Tabs */}
            <div className="flex border-b-2 border-neutral-900 mb-6 gap-2">
              <button
                type="button"
                onClick={() => setTab('login')}
                className={`flex-1 py-3 text-xs font-black uppercase tracking-wider text-center transition-all cursor-pointer border-2 rounded-none ${
                  tab === 'login'
                    ? 'border-neutral-900 text-neutral-900 bg-bauhaus-yellow shadow-hard'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => setTab('register')}
                className={`flex-1 py-3 text-xs font-black uppercase tracking-wider text-center transition-all cursor-pointer border-2 rounded-none ${
                  tab === 'register'
                    ? 'border-neutral-900 text-neutral-900 bg-bauhaus-yellow shadow-hard'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                }`}
              >
                Daftar Baru
              </button>
            </div>

            {/* Forms */}
            {tab === 'login' ? (
              <LoginForm onSwitchToRegister={() => setTab('register')} />
            ) : (
              <RegisterForm onSwitchToLogin={() => setTab('login')} />
            )}
          </div>
        </div>
      </main>

      {/* Mini Footer */}
      <footer className="w-full bg-white border-t-2 border-neutral-900 py-4 text-center text-xs font-bold text-neutral-600 uppercase tracking-wider">
        © 2026 KotaU. Platform Eksplorasi Perkotaan & Perencana Perjalanan Indonesia.
      </footer>
    </div>
  )
}
