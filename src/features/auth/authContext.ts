import { createContext } from 'react'
import type { AuthState, RoleRequest } from '@/types/user'
import type { RegisterResult, RoleRequestInput } from '@/lib/api/auth'

export interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>
  register: (
    email: string,
    password: string,
    username: string,
    fullName?: string
  ) => Promise<RegisterResult>
  logout: () => Promise<void>
  refreshProfile: () => Promise<void>
  submitRoleRequest: (input: RoleRequestInput) => Promise<RoleRequest>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
