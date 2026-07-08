/**
 * User & Profile type definitions for KotaU
 *
 * Auth handled by Supabase Auth (auth.users table).
 * Extended profile data lives in public.profiles table,
 * linked via auth.users.id foreign key.
 */

/** The three public-facing user categories (PRD §3) */
export type UserCategory = 'traveler' | 'lc' | 'lg'

/** Display labels for user categories */
export const USER_CATEGORY_LABELS: Record<UserCategory, string> = {
  traveler: 'Traveler',
  lc: 'Local Community',
  lg: 'Local Government',
}

/** User profile — maps to public.profiles table in Supabase */
export interface Profile {
  id: string              // UUID — references auth.users.id
  username: string
  full_name: string | null
  avatar_url: string | null
  category: UserCategory
  bio: string | null
  location: string | null // Home city/region
  website: string | null
  is_verified: boolean    // LG/LC accounts may have verification badge
  created_at: string      // ISO 8601
  updated_at: string      // ISO 8601
}

/** Partial profile for creating a new profile row post-registration */
export type CreateProfilePayload = Pick<Profile, 'id' | 'username' | 'category'> &
  Partial<Pick<Profile, 'full_name' | 'avatar_url' | 'bio'>>

/** Partial profile for updating user settings */
export type UpdateProfilePayload = Partial<
  Pick<Profile, 'username' | 'full_name' | 'avatar_url' | 'bio' | 'location' | 'website'>
>

/**
 * Auth session user — shaped from Supabase's session.user object.
 * Kept minimal; full data fetched from profiles table.
 */
export interface AuthUser {
  id: string
  email: string | null
  user_metadata: {
    avatar_url?: string
    full_name?: string
    name?: string
  }
}

/** Combined profile + auth session shape for the auth context */
export interface AuthState {
  user: AuthUser | null
  profile: Profile | null
  isLoading: boolean
  isAuthenticated: boolean
}
