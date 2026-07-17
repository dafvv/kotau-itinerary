import { createContext, useCallback, useContext, useState, useEffect, type ReactNode } from 'react'
import type { AuthState } from '@/types/user'

const AuthContext = createContext<AuthContextValue | null>(null)

interface AuthContextValue extends AuthState {
  login: (email: string) => void
  register: (email: string) => void
  logout: () => void
  refreshProfile: () => Promise<void>
  upgradeToLC: (businessName: string, category: string, address: string, phone: string) => Promise<void>
  upgradeToLG: () => Promise<void>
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
      const baseProfile = parsed.profile || {
        ...MOCK_PROFILE,
        username: parsed.email.split('@')[0],
        full_name: parsed.email.split('@')[0],
      };
      // Ensure category matches if explicitly saved
      if (parsed.category) {
        baseProfile.category = parsed.category;
      }
      setState({
        user: { id: 'mock-user-1', email: parsed.email, user_metadata: {} },
        profile: baseProfile,
        isLoading: false,
        isAuthenticated: true,
      })
    } else {
      setState(s => ({ ...s, isLoading: false }))
    }
  }, [])

  const login = useCallback((email: string) => {
    const category = email.startsWith('gov') ? 'lg' : email.startsWith('mitra') ? 'lc' : 'traveler'
    const profile = {
      ...MOCK_PROFILE,
      username: email.split('@')[0],
      full_name: email.split('@')[0],
      category
    }
    
    // Clear any previous query cache, history and save new session
    localStorage.setItem('kotau_dummy_session', JSON.stringify({ email, category, profile }))
    window.location.replace('/explore')
  }, [])

  const register = useCallback((email: string) => {
    login(email)
  }, [login])

  const logout = useCallback(() => {
    localStorage.removeItem('kotau_dummy_session')
    window.location.replace('/explore')
  }, [])
  
  const refreshProfile = useCallback(async () => {}, [])

  const upgradeToLC = useCallback(async (businessName: string, category: string, address: string, phone: string) => {
    setState(s => {
      if (!s.profile) return s;
      const updatedProfile = {
        ...s.profile,
        category: 'lc' as const,
        full_name: businessName,
        bio: `Kategori: ${category}. Alamat: ${address}. Hubungi: ${phone}`,
      };
      
      // Update session in localStorage
      const savedSession = localStorage.getItem('kotau_dummy_session');
      if (savedSession) {
        const parsed = JSON.parse(savedSession);
        localStorage.setItem('kotau_dummy_session', JSON.stringify({ ...parsed, category: 'lc', profile: updatedProfile }));
      } else {
        localStorage.setItem('kotau_dummy_session', JSON.stringify({ email: 'user@kotau.id', category: 'lc', profile: updatedProfile }));
      }

      return {
        ...s,
        profile: updatedProfile
      };
    });
  }, []);

  const upgradeToLG = useCallback(async () => {
    setState(s => {
      if (!s.profile) return s;
      const updatedProfile = {
        ...s.profile,
        category: 'lg' as const,
        full_name: 'Pemerintah Kota Yogyakarta',
        bio: 'Akun Resmi Pemerintah Kota Yogyakarta.',
      };
      
      // Update session in localStorage
      const savedSession = localStorage.getItem('kotau_dummy_session');
      if (savedSession) {
        const parsed = JSON.parse(savedSession);
        localStorage.setItem('kotau_dummy_session', JSON.stringify({ ...parsed, category: 'lg', profile: updatedProfile }));
      } else {
        localStorage.setItem('kotau_dummy_session', JSON.stringify({ email: 'gov@kotau.gov.id', category: 'lg', profile: updatedProfile }));
      }

      return {
        ...s,
        profile: updatedProfile
      };
    });
  }, []);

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
