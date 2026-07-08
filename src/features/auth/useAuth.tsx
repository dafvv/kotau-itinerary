import { createContext, useCallback, useContext, useState, useEffect, type ReactNode } from 'react'
import type { AuthState } from '@/types/user'

const AuthContext = createContext<AuthContextValue | null>(null)

interface AuthContextValue extends AuthState {
  login: (email: string) => void
  register: (email: string) => void
  logout: () => void
  refreshProfile: () => Promise<void>
}

interface AuthProviderProps {
  children: ReactNode
}

const MOCK_PROFILE = {
  id: 'mock-user-1',
  username: 'Traveler',
  category: 'traveler' as const,
  full_name: 'Budi Santoso',
  avatar_url: null,
  bio: 'Pencinta alam dan kuliner lokal.',
  location: 'Jakarta, Indonesia',
  website: null,
  is_verified: false,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, setState] = useState<AuthState>({
    user: null,
    profile: null,
    isLoading: true,
    isAuthenticated: false,
  })

  // Load from localStorage on mount
  useEffect(() => {
    const savedSession = localStorage.getItem('kotau_dummy_session')
    if (savedSession) {
      const parsed = JSON.parse(savedSession)
      setState({
        user: { id: 'mock-user-1', email: parsed.email, user_metadata: {} },
        profile: { ...MOCK_PROFILE, username: parsed.email.split('@')[0], full_name: parsed.email.split('@')[0] },
        isLoading: false,
        isAuthenticated: true,
      })
    } else {
      setState(s => ({ ...s, isLoading: false }))
    }
  }, [])

  const login = useCallback((email: string) => {
    localStorage.setItem('kotau_dummy_session', JSON.stringify({ email }))
    setState({
      user: { id: 'mock-user-1', email, user_metadata: {} },
      profile: { ...MOCK_PROFILE, username: email.split('@')[0], full_name: email.split('@')[0] },
      isLoading: false,
      isAuthenticated: true,
    })
  }, [])

  const register = useCallback((email: string) => {
    login(email)
  }, [login])

  const logout = useCallback(() => {
    localStorage.removeItem('kotau_dummy_session')
    setState({
      user: null,
      profile: null,
      isLoading: false,
      isAuthenticated: false,
    })
  }, [])
  
  const refreshProfile = useCallback(async () => {}, [])

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout, refreshProfile }}>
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
