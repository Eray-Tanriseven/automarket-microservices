import { useContext } from 'react'
import { ToastContext } from './toast-state.ts'

export function useToast() {
  const value = useContext(ToastContext)
  if (!value) {
    throw new Error('useToast must be used within ToastProvider')
  }
  return value
}
