import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { LoginForm } from '@/features/auth/LoginForm'
import { RegisterForm } from '@/features/auth/RegisterForm'
import { useAuth } from '@/features/auth/useAuth'
import { Card } from '@/components/ui/Card'

type AuthTab = 'login' | 'register'

/**
 * Auth page — tabbed login/register interface.
 * Redirects authenticated users back to their intended destination.
 */
export function AuthPage() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()
  const [tab, setTab] = useState<AuthTab>('login')

  // Redirect destination from AuthGuard state, or default to home
  const from = (location.state as { from?: Location })?.from?.pathname ?? '/'

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-kotau-blue border-t-transparent" role="status" aria-label="Memuat..." />
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to={from} replace />
  }

  return (
    <div className="min-h-[calc(100dvh-200px)] flex items-center justify-center py-12">
      <div className="w-full max-w-md">
        {/* Brand header */}
        <div className="text-center mb-8">
          <h1 className="font-display text-4xl font-black mb-1">
            <span className="text-kotau-blue">Kota</span>
            <span className="text-kotau-red">U</span>
          </h1>
          <p className="text-text-secondary text-sm">
            {tab === 'login'
              ? 'Masuk ke akunmu dan mulai berjelajah'
              : 'Bergabung dengan komunitas traveler Indonesia'}
          </p>
        </div>

        <Card bezel padding="lg">
          {/* Tab switcher */}
          <div
            className="flex rounded-xl bg-surface-secondary p-1 mb-6"
            role="tablist"
            aria-label="Mode autentikasi"
          >
            {(['login', 'register'] as AuthTab[]).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                aria-controls={`panel-${t}`}
                id={`tab-${t}`}
                onClick={() => setTab(t)}
                className={`
                  flex-1 py-2 rounded-lg text-sm font-semibold cursor-pointer
                  transition-all duration-200
                  ${tab === t
                    ? 'bg-surface-card text-text-primary shadow-sm'
                    : 'text-text-muted hover:text-text-secondary'
                  }
                `}
              >
                {t === 'login' ? 'Masuk' : 'Daftar'}
              </button>
            ))}
          </div>

          {/* Tab panels */}
          <div
            id="panel-login"
            role="tabpanel"
            aria-labelledby="tab-login"
            hidden={tab !== 'login'}
          >
            {tab === 'login' && (
              <LoginForm
                onSuccess={() => { /* AuthProvider's onAuthStateChange handles redirect */ }}
                onSwitchToRegister={() => setTab('register')}
              />
            )}
          </div>

          <div
            id="panel-register"
            role="tabpanel"
            aria-labelledby="tab-register"
            hidden={tab !== 'register'}
          >
            {tab === 'register' && (
              <RegisterForm
                onSwitchToLogin={() => setTab('login')}
              />
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
