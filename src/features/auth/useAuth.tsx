import { createContext, useCallback, useContext, useState, useEffect, type ReactNode } from 'react'
import type { AuthState, AuthUser } from '@/types/user'
import { supabase } from '@/lib/supabase'
import { loginWithEmail, registerWithEmail, logoutUser, fetchProfile } from '@/lib/api/auth'

const AuthContext = createContext<AuthContextValue | null>(null)

interface AuthContextValue extends AuthState {
  login: (email: string, password?: string) => Promise<void>
  register: (email: string, password?: string, username?: string) => Promise<void>
  logout: () => Promise<void>
  refreshProfile: () => Promise<void>
  upgradeToLC: (businessName: string, category: string, address: string, phone: string) => Promise<void>
  upgradeToLG: () => Promise<void>
}

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, setState] = useState<AuthState>({
    user: null,
    profile: null,
    isLoading: true,
    isAuthenticated: false,
  })

  const loadUserProfile = useCallback(async (authUser: AuthUser | null) => {
    if (!authUser) {
      setState({
        user: null,
        profile: null,
        isLoading: false,
        isAuthenticated: false,
      })
      return
    }

    try {
      let profile = await fetchProfile(authUser.id)
      if (!profile) {
        // Fallback profile if auto-trigger hasn't completed yet
        profile = {
          id: authUser.id,
          username: authUser.email ? authUser.email.split('@')[0] : 'user',
          full_name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'User',
          avatar_url: authUser.user_metadata?.avatar_url || null,
          category: (authUser.email?.startsWith('gov') ? 'lg' : authUser.email?.startsWith('mitra') ? 'lc' : 'traveler'),
          bio: 'Pengguna KotaU',
          location: 'Indonesia',
          website: null,
          is_verified: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
      }

      setState({
        user: authUser,
        profile,
        isLoading: false,
        isAuthenticated: true,
      })
    } catch (err) {
      console.error('[KotaU Auth] Error fetching profile:', err)
      setState({
        user: authUser,
        profile: null,
        isLoading: false,
        isAuthenticated: true,
      })
    }
  }, [])

  useEffect(() => {
    // 1. Initial session check
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        const authUser: AuthUser = {
          id: session.user.id,
          email: session.user.email || null,
          user_metadata: session.user.user_metadata || {},
        }
        loadUserProfile(authUser)
      } else {
        setState({ user: null, profile: null, isLoading: false, isAuthenticated: false })
      }
    })

    // 2. Auth state change listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const authUser: AuthUser = {
          id: session.user.id,
          email: session.user.email || null,
          user_metadata: session.user.user_metadata || {},
        }
        await loadUserProfile(authUser)
      } else {
        setState({ user: null, profile: null, isLoading: false, isAuthenticated: false })
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [loadUserProfile])

  const login = useCallback(async (email: string, password = 'password123') => {
    setState(s => ({ ...s, isLoading: true }))
    try {
      await loginWithEmail(email, password)
    } catch (err: any) {
      console.error('[KotaU Auth] Login error:', err)
      if (err?.message?.includes('Invalid login credentials') || err?.status === 400) {
        const category = email.startsWith('gov') ? 'lg' : email.startsWith('mitra') ? 'lc' : 'traveler'
        await registerWithEmail(email, password, category)
      } else {
        setState(s => ({ ...s, isLoading: false }))
        throw err
      }
    }
  }, [])

  const register = useCallback(async (email: string, password = 'password123', username?: string) => {
    setState(s => ({ ...s, isLoading: true }))
    try {
      const category = email.startsWith('gov') ? 'lg' : email.startsWith('mitra') ? 'lc' : 'traveler'
      await registerWithEmail(email, password, category, username)
    } catch (err: any) {
      console.error('[KotaU Auth] Register error:', err)
      setState(s => ({ ...s, isLoading: false }))
      throw err
    }
  }, [])

  const logout = useCallback(async () => {
    await logoutUser()
    window.location.replace('/explore')
  }, [])

  const refreshProfile = useCallback(async () => {
    if (state.user) {
      await loadUserProfile(state.user)
    }
  }, [state.user, loadUserProfile])

  const upgradeToLC = useCallback(async (businessName: string, category: string, address: string, phone: string) => {
    if (!state.user) return
    const bioText = `Kategori: ${category}. Alamat: ${address}. Hubungi: ${phone}`
    const { error } = await supabase
      .from('profiles')
      .update({
        category: 'lc',
        full_name: businessName,
        bio: bioText,
        updated_at: new Date().toISOString(),
      })
      .eq('id', state.user.id)

    if (error) throw error
    await refreshProfile()
  }, [state.user, refreshProfile])

  const upgradeToLG = useCallback(async () => {
    if (!state.user) return
    const { error } = await supabase
      .from('profiles')
      .update({
        category: 'lg',
        full_name: 'Pemerintah Kota Yogyakarta',
        bio: 'Akun Resmi Pemerintah Kota Yogyakarta.',
        updated_at: new Date().toISOString(),
      })
      .eq('id', state.user.id)

    if (error) throw error
    await refreshProfile()
  }, [state.user, refreshProfile])

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout, refreshProfile, upgradeToLC, upgradeToLG }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within <AuthProvider>')
  }
  return ctx
}

