import { createContext } from 'react'

export type ToastContextValue = {
  notify: (title: string, detail?: string) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)
