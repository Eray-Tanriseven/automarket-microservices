import { createContext } from 'react'
import type { AuthResponse, Session } from '../types/api.ts'

export type AuthContextValue = {
  session: Session | null
  signIn: (response: AuthResponse) => void
  signOut: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
