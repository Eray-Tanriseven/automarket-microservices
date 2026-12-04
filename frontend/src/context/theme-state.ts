import { createContext } from 'react'

export type ThemeContextValue = {
  dark: boolean
  toggle: () => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)
