/**
 * TanStack Query client configuration for KotaU
 *
 * Configured for a community platform with:
 * - Generous staleTime for public content (POIs, articles rarely change rapidly)
 * - Retry logic: only retry on server errors, not on auth/validation errors
 * - Error logging: in development only — never log tokens/credentials
 */
import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      /**
       * Data considered fresh for 60s before background refetch.
       * Override per-query for real-time needs.
       */
      staleTime: 60 * 1000,
      /**
       * Keep unused data in cache for 5 minutes after last observer unmounts.
       */
      gcTime: 5 * 60 * 1000,
      /**
       * Retry: skip retrying on 4xx errors (auth failures, not found, etc.)
       * Only retry on transient server/network errors.
       */
      retry: (failureCount: number, error: unknown) => {
        if (failureCount >= 3) return false
        if (
          error &&
          typeof error === 'object' &&
          'status' in error &&
          typeof (error as { status: number }).status === 'number'
        ) {
          const status = (error as { status: number }).status
          if (status >= 400 && status < 500) return false
        }
        return true
      },
      retryDelay: (attempt: number) => Math.min(1000 * 2 ** attempt, 30000),
      /**
       * Refetch on window focus — good for map data staying fresh
       * when user switches tabs.
       */
      refetchOnWindowFocus: true,
    },
    mutations: {
      /**
       * Don't auto-retry mutations — user actions should fail fast
       * and surface an error message.
       */
      retry: false,
    },
  },
})
