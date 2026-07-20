import { supabase } from '../supabase'
import type { Profile } from '@/types/user'

export async function loginWithEmail(email: string, password = 'password123'): Promise<Profile> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .single()

  if (profileError) throw profileError
  return profile as Profile
}

export async function registerWithEmail(
  email: string,
  password = 'password123',
  category: 'traveler' | 'lc' | 'lg' = 'traveler',
  username?: string
): Promise<Profile> {
  const finalUsername = username || email.split('@')[0]
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        username: finalUsername,
        full_name: finalUsername,
        category,
      },
    },
  })
  if (error) throw error
  if (!data.user) throw new Error('Registrasi gagal')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .maybeSingle()

  return (profile || {
    id: data.user.id,
    username: finalUsername,
    full_name: finalUsername,
    avatar_url: null,
    category,
    bio: 'Pengguna KotaU',
    location: 'Indonesia',
    website: null,
    is_verified: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }) as Profile
}

export async function logoutUser(): Promise<void> {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error
  return data as Profile | null
}
