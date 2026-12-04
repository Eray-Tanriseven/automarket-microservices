import { useEffect, useState, type ReactNode } from 'react'
import { readStorage, writeStorage } from '../lib/storage.ts'
import { ThemeContext, type ThemeContextValue } from './theme-state.ts'

const STORAGE_KEY = 'automarket.theme'
type ThemeChoice = 'light' | 'dark'

function systemDark(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

function initialDark(): boolean {
  return document.documentElement.classList.contains('dark')
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(initialDark)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  useEffect(() => {
    const stored = readStorage(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') {
      return
    }
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => setDark(systemDark())
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [])

  const value: ThemeContextValue = {
    dark,
    toggle: () => {
      const next: ThemeChoice = dark ? 'light' : 'dark'
      writeStorage(STORAGE_KEY, next)
      setDark(next === 'dark')
    },
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
