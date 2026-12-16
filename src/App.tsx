import { QueryClientProvider } from '@tanstack/react-query'
import { Analytics } from '@vercel/analytics/react'
import { AuthProvider } from '@/features/auth'
import { ToastProvider } from '@/components/ui'
import { Router } from './router'
import { queryClient } from '@/lib/queryClient'

/**
 * KotaU Application Root
 *
 * Provider hierarchy (outermost → innermost):
 *   QueryClientProvider — TanStack Query (server state)
 *   AuthProvider        — Supabase auth context
 *   ToastProvider       — Global inline toast notifications
 *   Router              — React Router with Warm Editorial shells
 */
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <Router />
        </ToastProvider>
        <Analytics />
      </AuthProvider>
    </QueryClientProvider>
  )
}
