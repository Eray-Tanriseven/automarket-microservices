import { tr } from '../content/tr.ts'
import type { CarStatus, OrderStatus } from '../types/api.ts'

export function CarStatusBadge({ status }: { status: CarStatus }) {
  const sold = status === 'SOLD'
  return (
    <span className={sold ? 'badge-sold' : 'badge-ok'}>
      {sold ? tr.showroom.sold : tr.showroom.available}
    </span>
  )
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const failed = status === 'FAILED'
  return <span className={failed ? 'badge-sold' : 'badge-ok'}>{failed ? tr.orders.failed : tr.orders.completed}</span>
}
