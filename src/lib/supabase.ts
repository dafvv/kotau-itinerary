/**
 * Supabase Client Singleton for KotaU
 *
 * Uses @supabase/supabase-js browser client with PKCE auth flow.
 *
 * Security directives:
 * - Never expose service_role key here — use only the anon key
 * - Tokens managed by Supabase via browser storage with auto-refresh
 * - Always use Row Level Security (RLS) policies on the DB side
 */
import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    '[KotaU] Missing Supabase environment variables.\n' +
      'Copy .env.example to .env and fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
  )
}

/**
 * Singleton Supabase browser client.
 * Import this directly — do NOT create new clients elsewhere.
 */
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    flowType: 'pkce',
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})

/**
 * Get the current session. Returns null if not authenticated.
 * Prefer using the AuthContext/useAuth hook in components.
 */
export async function getSession() {
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  return data.session
}

/**
 * Get the current verified user from Supabase Auth.
 * Returns null if unauthenticated.
 */
export async function getCurrentUser() {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error) return null
  return user
}

/** Supabase Storage bucket names */
export const STORAGE_BUCKETS = {
  AVATARS: 'avatars',
  POI_IMAGES: 'poi-images',
  ARTICLE_IMAGES: 'article-images',
  LISTING_IMAGES: 'listing-images',
  POST_IMAGES: 'post-images',
} as const

export type StorageBucket = (typeof STORAGE_BUCKETS)[keyof typeof STORAGE_BUCKETS]

/**
 * Generates a public URL for a file in Supabase Storage.
 * Returns null if path is null/undefined.
 */
export function getStorageUrl(
  bucket: StorageBucket,
  path: string | null | undefined
): string | null {
  if (!path) return null
  const {
    data: { publicUrl },
  } = supabase.storage.from(bucket).getPublicUrl(path)
  return publicUrl
}

/** Extracts a human-readable message from a Supabase error */
export function getSupabaseErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'message' in error) {
    return String((error as { message: unknown }).message)
  }
  if (error instanceof Error) {
    return error.message
  }
  return 'Terjadi kesalahan. Silakan coba lagi.'
}
