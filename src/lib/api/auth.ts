import { MOCK_PROFILES } from '@/data/mockData';
import type { Profile } from '@/types/user';

// TODO: [BACKEND_INTEGRATION] Replace mock logic with real Supabase queries

export async function loginWithEmail(_email: string): Promise<Profile> {
  await new Promise(resolve => setTimeout(resolve, 500));
  return MOCK_PROFILES[0] as Profile;

  /*
  // REAL BACKEND LOGIC:
  import { supabase } from '../supabase'
  const { data, error } = await supabase.auth.signInWithPassword({ email, password: 'password' })
  if (error) throw error
  
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', data.user.id).single()
  return profile
  */
}

export async function logoutUser(): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 300));

  /*
  // REAL BACKEND LOGIC:
  import { supabase } from '../supabase'
  await supabase.auth.signOut()
  */
}
