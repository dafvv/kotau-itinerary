/**
 * User & Profile type definitions for KotaU
 *
 * Auth handled by Supabase Auth (auth.users table).
 * Extended profile data lives in public.profiles table,
 * linked via auth.users.id foreign key.
 */

export type UserCategory = 'traveler' | 'lc' | 'lg'

export const USER_CATEGORY_LABELS: Record<UserCategory, string> = {
  traveler: 'Traveler',
  lc: 'Local Community',
  lg: 'Local Government',
}

/** User profile — maps to public.profiles table in Supabase */
export interface Profile {
  id: string
  username: string
  full_name: string | null
  avatar_url: string | null
  category: UserCategory
  bio: string | null
  location: string | null
  website: string | null
  is_verified: boolean
  created_at: string
  updated_at: string
}

export type CreateProfilePayload = Pick<Profile, 'id' | 'username' | 'category'> &
  Partial<Pick<Profile, 'full_name' | 'avatar_url' | 'bio'>>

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

export type RoleRequestStatus = 'pending' | 'approved' | 'rejected'

export interface RoleRequest {
  id: string
  user_id: string
  requested_category: 'lc' | 'lg'
  business_name: string | null
  organization: string | null
  details: Record<string, unknown>
  status: RoleRequestStatus
  reviewed_by: string | null
  reviewed_at: string | null
  created_at: string
  updated_at: string
}

export interface RoleRequestWithApplicant extends RoleRequest {
  applicant?: {
    username: string
    full_name: string | null
    avatar_url: string | null
    location: string | null
  } | null
}
