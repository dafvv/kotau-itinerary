import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { AuthState, AuthUser } from '@/types/user'
import { supabase } from '@/lib/supabase'
import {
  fetchProfile,
  loginWithEmail,
  logoutUser,
  registerWithEmail,
  requestRoleUpgrade,
  toAuthUser,
  type RoleRequestInput,
} from '@/lib/api/auth'
import { AuthContext } from './authContext'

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

  const isMountedRef = useRef(true)

  const syncUserSession = useCallback(async (authUser: AuthUser | null) => {
    if (!authUser) {
      if (isMountedRef.current) {
        setState({
          user: null,
          profile: null,
          isLoading: false,
          isAuthenticated: false,
        })
      }
      return
    }

    try {
      const profile = await fetchProfile(authUser.id)
      if (!isMountedRef.current) return

      setState({
        user: authUser,
        profile,
        isLoading: false,
        isAuthenticated: true,
      })
    } catch (err) {
      console.error('[KotaU Auth] Error fetching profile:', err)
      if (!isMountedRef.current) return

      setState({
        user: authUser,
        profile: null,
        isLoading: false,
        isAuthenticated: true,
      })
    }
  }, [])

  useEffect(() => {
    isMountedRef.current = true

    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        if (!isMountedRef.current) return
        if (session?.user) {
          void syncUserSession(toAuthUser(session.user))
        } else {
          setState({ user: null, profile: null, isLoading: false, isAuthenticated: false })
        }
      })
      .catch((err) => {
        console.error('[KotaU Auth] Error getting initial session:', err)
        if (isMountedRef.current) {
          setState({ user: null, profile: null, isLoading: false, isAuthenticated: false })
        }
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMountedRef.current) return
      if (session?.user) {
        void syncUserSession(toAuthUser(session.user))
      } else {
        setState({ user: null, profile: null, isLoading: false, isAuthenticated: false })
      }
    })

    return () => {
      isMountedRef.current = false
      subscription.unsubscribe()
    }
  }, [syncUserSession])

  const login = useCallback(async (email: string, password: string) => {
    const profile = await loginWithEmail(email, password)
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (user && isMountedRef.current) {
      setState({
        user: toAuthUser(user),
        profile,
        isLoading: false,
        isAuthenticated: true,
      })
    }
  }, [])

  const register = useCallback(
    async (email: string, password: string, username: string, fullName?: string) => {
      const result = await registerWithEmail({ email, password, username, fullName })
      if (!result.needsEmailConfirmation && result.user && isMountedRef.current) {
        setState({
          user: result.user,
          profile: result.profile,
          isLoading: false,
          isAuthenticated: true,
        })
      }
      return result
    },
    []
  )

  const logout = useCallback(async () => {
    await logoutUser()
    if (isMountedRef.current) {
      setState({ user: null, profile: null, isLoading: false, isAuthenticated: false })
    }
    window.location.replace('/')
  }, [])

  const refreshProfile = useCallback(async () => {
    if (state.user) {
      await syncUserSession(state.user)
    }
  }, [state.user, syncUserSession])

  const submitRoleRequest = useCallback(async (input: RoleRequestInput) => {
    return requestRoleUpgrade(input)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
        refreshProfile,
        submitRoleRequest,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
