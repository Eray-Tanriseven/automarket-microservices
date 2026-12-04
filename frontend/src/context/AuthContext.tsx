import { useMemo, useState, type ReactNode } from 'react'
import { bindAuth } from '../api/client.ts'
import { isTokenExpired } from '../lib/jwt.ts'
import { readStorage, removeStorage, writeStorage } from '../lib/storage.ts'
import type { AuthResponse, Session } from '../types/api.ts'
import { AuthContext, type AuthContextValue } from './auth-state.ts'

const STORAGE_KEY = 'automarket.session'

function loadSession(): Session | null {
  const raw = readStorage(STORAGE_KEY)
  if (!raw) {
    return null
  }
  try {
    const parsed = JSON.parse(raw) as Session
    if (!parsed.token || !parsed.email || isTokenExpired(parsed.token)) {
      removeStorage(STORAGE_KEY)
      return null
    }
    return parsed
  } catch {
    removeStorage(STORAGE_KEY)
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(loadSession)

  const value = useMemo<AuthContextValue>(() => {
    const signIn = (response: AuthResponse) => {
      const next: Session = {
        token: response.token,
        email: response.email,
        fullName: response.fullName,
        role: response.role,
      }
      writeStorage(STORAGE_KEY, JSON.stringify(next))
      setSession(next)
    }
    const signOut = () => {
      removeStorage(STORAGE_KEY)
      setSession(null)
    }
    bindAuth(
      () => {
        const current = readStorage(STORAGE_KEY)
        if (!current) {
          return null
        }
        try {
          const parsed = JSON.parse(current) as Session
          if (!parsed.token || isTokenExpired(parsed.token)) {
            return null
          }
          return parsed.token
        } catch {
          return null
        }
      },
      () => {
        signOut()
        window.dispatchEvent(new CustomEvent('automarket:unauthorized'))
      },
    )
    return { session, signIn, signOut }
  }, [session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
