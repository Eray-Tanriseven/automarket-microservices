import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { fetchCars } from '../api/cars.ts'
import { fetchMyOrders } from '../api/orders.ts'
import { OrderStatusBadge } from '../components/StatusBadge.tsx'
import { tr } from '../content/tr.ts'
import { formatDate, formatMoney } from '../lib/format.ts'

export function OrdersPage() {
  const orders = useQuery({ queryKey: ['orders'], queryFn: fetchMyOrders })
  const cars = useQuery({ queryKey: ['cars'], queryFn: fetchCars })

  return (
    <section>
      <h1 className="text-3xl font-semibold">{tr.orders.title}</h1>
      <p className="mt-1 mb-6 text-muted">{tr.orders.lead}</p>
      {orders.isPending ? <div className="h-40 animate-pulse rounded-xl bg-line" /> : null}
      {orders.isError ? (
        <div className="rounded-xl border border-line bg-surface p-6">
          <p>{tr.orders.loadError}</p>
          <button type="button" className="btn-primary mt-4" onClick={() => void orders.refetch()}>
            {tr.orders.retry}
          </button>
        </div>
      ) : null}
      {orders.data && orders.data.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-surface px-6 py-12 text-center">
          <p className="text-lg font-medium">{tr.orders.empty}</p>
          <p className="mt-1 text-muted">{tr.orders.emptyLead}</p>
          <Link to="/" className="btn-primary mt-4 inline-flex">
            {tr.nav.showroom}
          </Link>
        </div>
      ) : null}
      {orders.data && orders.data.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">{tr.orders.id}</th>
                <th className="px-4 py-3 font-medium">{tr.orders.car}</th>
                <th className="px-4 py-3 font-medium">{tr.orders.amount}</th>
                <th className="px-4 py-3 font-medium">{tr.orders.status}</th>
                <th className="px-4 py-3 font-medium">{tr.orders.date}</th>
              </tr>
            </thead>
            <tbody>
              {orders.data.map((order) => {
                const car = cars.data?.find((item) => item.id === order.carId)
                const carLabel = car ? `${car.brand} ${car.model}` : `${tr.orders.unknownCar} #${order.carId}`
                return (
                  <tr key={order.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 font-medium">{order.id}</td>
                    <td className="px-4 py-3">{carLabel}</td>
                    <td className="px-4 py-3">{formatMoney(order.price)}</td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3">{formatDate(order.createdAt)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  )
}
