import { createContext } from 'react'
import type { AuthState } from '@/types/user'

export interface AuthContextValue extends AuthState {
  login: (email: string, password?: string) => Promise<void>
  register: (email: string, password?: string, username?: string) => Promise<void>
  logout: () => Promise<void>
  refreshProfile: () => Promise<void>
  upgradeToLC: (businessName: string, category: string, address: string, phone: string) => Promise<void>
  upgradeToLG: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
