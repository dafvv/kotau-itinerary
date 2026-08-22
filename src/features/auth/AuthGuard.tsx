import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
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
      <div className="min-h-[100dvh] bg-[#F0F0F0] flex items-center justify-center">
        <div
          className="h-8 w-8 animate-spin border-4 border-neutral-900 border-t-bauhaus-yellow shadow-hard-sm"
          role="status"
          aria-label="Memuat..."
        />
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to={redirectTo}
        state={{ from: location }}
        replace
      />
    )
  }

  if (requiredCategory && profile?.category !== requiredCategory) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 text-center px-4">
        <div className="h-14 w-14 rounded-none bg-error-bg border-2 border-neutral-900 shadow-hard-sm flex items-center justify-center">
          <svg className="h-7 w-7 text-error" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
          </svg>
        </div>
        <h2 className="font-display text-xl font-bold text-neutral-900 uppercase tracking-tight">Akses Ditolak</h2>
        <p className="text-neutral-600 text-xs max-w-xs">
          Halaman ini hanya untuk pengguna dengan kategori{' '}
          <strong>{requiredCategory.toUpperCase()}</strong>.
        </p>
      </div>
    )
  }

  return <>{children}</>
}
