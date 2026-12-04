import { useEffect, useId, useRef } from 'react'
import { tr } from '../content/tr.ts'
import { formatMoney, formatNumber } from '../lib/format.ts'
import type { Car } from '../types/api.ts'

type Props = {
  car: Car
  pending: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function BuyDialog({ car, pending, onCancel, onConfirm }: Props) {
  const titleId = useId()
  const cancelRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    cancelRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !pending) {
        onCancel()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel, pending])

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/50 p-4 sm:items-center" onMouseDown={pending ? undefined : onCancel}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-md rounded-xl border border-line bg-surface p-5 shadow-xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2 id={titleId} className="text-lg font-semibold">
          {tr.buy.title}
        </h2>
        <p className="mt-3 text-ink">
          {car.brand} {car.model} · {car.year}
        </p>
        <p className="mt-1 text-sm text-muted">
          {formatNumber(car.mileage)} {tr.showroom.mileage} · {car.fuelType} · {car.transmission}
        </p>
        <p className="mt-3 text-xl font-semibold text-accent">{formatMoney(car.price)}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button ref={cancelRef} type="button" className="btn-ghost" onClick={onCancel} disabled={pending}>
            {tr.buy.cancel}
          </button>
          <button type="button" className="btn-primary" onClick={onConfirm} disabled={pending}>
            {pending ? tr.buy.working : tr.buy.confirm}
          </button>
        </div>
      </div>
    </div>
  )
}
