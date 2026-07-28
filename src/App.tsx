import { QueryClientProvider } from '@tanstack/react-query'
import { Analytics } from '@vercel/analytics/react'
import { AuthProvider } from '@/features/auth'
import { Router } from './router'
import { queryClient } from '@/lib/queryClient'

/**
 * KotaU Application Root
 *
 * Provider hierarchy (outermost → innermost):
 *   QueryClientProvider — TanStack Query (server state)
 *   AuthProvider        — Supabase auth context
 *   Router              — React Router with AppShell
 *
 * No ErrorBoundary here — per-route error boundaries will be added
 * during feature implementation phase.
 */
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router />
        <Analytics />
      </AuthProvider>
    </QueryClientProvider>
  )
}
