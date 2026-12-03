import type { ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { Loader2, ShieldAlert } from 'lucide-react'
import { useAuth } from './useAuth'

interface AuthGuardProps {
  children: ReactNode
  redirectTo?: string
  requiredCategory?: 'traveler' | 'lc' | 'lg'
}

export function AuthGuard({
  children,
  redirectTo = '/auth',
  requiredCategory,
}: AuthGuardProps) {
  const { isAuthenticated, isLoading, profile } = useAuth()
  const location = useLocation()

  // Wait for initial session resolution — avoid flash of redirect
  if (isLoading) {
    return (
      <div className="min-h-[60vh] bg-surface flex items-center justify-center">
        <Loader2
          className="h-7 w-7 animate-spin text-primary-600"
          role="status"
          aria-label="Memuat..."
        />
      </div>
    )
  }

  if (!isAuthenticated) {
    const redirectPath = `${location.pathname}${location.search}`
    const target = redirectTo.includes('?')
      ? redirectTo
      : `${redirectTo}?redirect=${encodeURIComponent(redirectPath)}`
    return <Navigate to={target} state={{ from: location }} replace />
  }

  if (requiredCategory && profile?.category !== requiredCategory) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center px-4">
        <div className="w-12 h-12 rounded-full bg-error-bg text-error flex items-center justify-center">
          <ShieldAlert size={22} strokeWidth={1.75} />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-stone-900">Akses terbatas</h2>
          <p className="text-sm text-stone-500 max-w-sm">
            Halaman ini hanya tersedia untuk akun dengan peran{' '}
            <strong className="text-stone-800">{requiredCategory.toUpperCase()}</strong>.
          </p>
        </div>
        <Link
          to="/explore"
          className="inline-flex items-center justify-center h-10 px-4 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold shadow-xs transition-colors"
        >
          Kembali ke Eksplorasi
        </Link>
      </div>
    )
  }

  return <>{children}</>
}
