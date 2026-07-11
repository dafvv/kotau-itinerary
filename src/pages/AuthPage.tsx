import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { EASE_OUT } from '@/lib/motion'
import { LoginForm } from '@/features/auth/LoginForm'
import { RegisterForm } from '@/features/auth/RegisterForm'
import { useAuth } from '@/features/auth/useAuth'
import { Card } from '@/components/ui/Card'

type AuthTab = 'login' | 'register'

/**
 * Auth page — tabbed login/register interface.
 * Redirects authenticated users back to their intended destination.
 * Tab panels animate with a crossfade + slight horizontal slide.
 */
export function AuthPage() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()
  const [tab, setTab] = useState<AuthTab>('login')

  // Redirect destination from AuthGuard state, or default to home
  const from = (location.state as { from?: Location })?.from?.pathname ?? '/explore'

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-blue border-t-transparent" role="status" aria-label="Memuat..." />
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to={from} replace />
  }

  return (
    <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-28 md:pt-28 md:pb-12 min-h-[calc(100dvh-200px)] flex items-center justify-center py-12">
      <div className="w-full max-w-md">
        {/* Brand header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="text-center mb-8"
        >
          <h1 className="font-display text-4xl font-black mb-1">
            <span className="text-brand-blue">Kota</span>
            <span className="text-brand-red">U</span>
          </h1>
          {/* Subtitle crossfades when tab changes */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={tab}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="text-text-secondary text-sm"
            >
              {tab === 'login'
                ? 'Masuk ke akunmu dan mulai berjelajah'
                : 'Bergabung dengan komunitas traveler Indonesia'}
            </motion.p>
          </AnimatePresence>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.06, ease: EASE_OUT }}
        >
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

            {/* Animated Tab panels — crossfade + horizontal slide */}
            <AnimatePresence mode="wait" initial={false}>
              {tab === 'login' ? (
                <motion.div
                  key="login"
                  id="panel-login"
                  role="tabpanel"
                  aria-labelledby="tab-login"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.24, ease: EASE_OUT }}
                >
                  <LoginForm
                    onSuccess={() => { /* AuthProvider's onAuthStateChange handles redirect */ }}
                    onSwitchToRegister={() => setTab('register')}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="register"
                  id="panel-register"
                  role="tabpanel"
                  aria-labelledby="tab-register"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.24, ease: EASE_OUT }}
                >
                  <RegisterForm
                    onSwitchToLogin={() => setTab('login')}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
