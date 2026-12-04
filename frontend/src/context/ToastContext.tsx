import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { ToastContext } from './toast-state.ts'

type Toast = { id: number; title: string; detail?: string }

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const notify = useCallback((title: string, detail?: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000)
    setToasts((current) => [...current, { id, title, detail }])
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id))
    }, 5200)
  }, [])
  const value = useMemo(() => ({ notify }), [notify])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} role="status" className="pointer-events-auto w-full max-w-md rounded-lg border border-line bg-surface px-4 py-3 shadow-lg">
            <p className="font-semibold text-ink">{toast.title}</p>
            {toast.detail ? <p className="mt-1 text-sm text-muted">{toast.detail}</p> : null}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
