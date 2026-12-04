import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router'
import { ApiError } from '../api/client.ts'
import { fetchCars } from '../api/cars.ts'
import { createOrder } from '../api/orders.ts'
import { BuyDialog } from '../components/BuyDialog.tsx'
import { CarStatusBadge } from '../components/StatusBadge.tsx'
import { tr } from '../content/tr.ts'
import { useAuth } from '../context/useAuth.ts'
import { useToast } from '../context/useToast.ts'
import { formatMoney, formatNumber } from '../lib/format.ts'
import type { Car, CarStatus } from '../types/api.ts'

type StatusFilter = 'ALL' | CarStatus
type Sort = 'none' | 'asc' | 'desc'

export function HomePage() {
  const cars = useQuery({ queryKey: ['cars'], queryFn: fetchCars })
  const { session } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const { notify } = useToast()
  const [query, setQuery] = useState('')
  const [brand, setBrand] = useState('')
  const [status, setStatus] = useState<StatusFilter>('ALL')
  const [sort, setSort] = useState<Sort>('none')
  const [selected, setSelected] = useState<Car | null>(null)

  const returnedCarId = (location.state as { carId?: number } | null)?.carId
  const brands = useMemo(() => {
    const names = new Set((cars.data ?? []).map((car) => car.brand))
    return [...names].sort((a, b) => a.localeCompare(b, 'tr'))
  }, [cars.data])

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase('tr')
    const list = (cars.data ?? []).filter((car) => {
      const matchesText = needle.length === 0 || `${car.brand} ${car.model}`.toLocaleLowerCase('tr').includes(needle)
      const matchesBrand = brand.length === 0 || car.brand === brand
      const matchesStatus = status === 'ALL' || car.status === status
      return matchesText && matchesBrand && matchesStatus
    })
    if (sort === 'asc') {
      list.sort((a, b) => a.price - b.price)
    }
    if (sort === 'desc') {
      list.sort((a, b) => b.price - a.price)
    }
    return list
  }, [brand, cars.data, query, sort, status])

  const purchase = useMutation({
    mutationFn: (carId: number) => createOrder(carId),
    onMutate: async (carId) => {
      await queryClient.cancelQueries({ queryKey: ['cars'] })
      const previous = queryClient.getQueryData<Car[]>(['cars'])
      queryClient.setQueryData<Car[]>(['cars'], (current) =>
        current?.map((car) => (car.id === carId ? { ...car, status: 'SOLD' } : car)),
      )
      return { previous }
    },
    onError: (error, _carId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['cars'], context.previous)
      }
      if (error instanceof ApiError && (error.status === 404 || error.status === 409)) {
        void queryClient.invalidateQueries({ queryKey: ['cars'] })
        notify(error.status === 404 ? tr.buy.missing : tr.buy.unavailable)
        return
      }
      if (error instanceof ApiError && error.status === 503) {
        notify(tr.buy.retryLater)
        return
      }
      notify(error instanceof Error ? error.message : tr.buy.retryLater)
    },
    onSuccess: async () => {
      notify(tr.buy.success, tr.buy.notice)
      setSelected(null)
      await queryClient.invalidateQueries({ queryKey: ['cars'] })
      await queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
  })

  const pendingCar = returnedCarId != null ? (cars.data ?? []).find((car) => car.id === returnedCarId && car.status === 'AVAILABLE') : undefined
  const dialogCar = selected ?? pendingCar ?? null

  return (
    <section>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{tr.showroom.title}</h1>
          <p className="mt-1 max-w-2xl text-muted">{tr.showroom.lead}</p>
        </div>
        {cars.data ? (
          <p className="text-sm text-muted">
            {visible.length} {tr.showroom.results}
          </p>
        ) : null}
      </header>
      <div className="mb-6 grid gap-3 rounded-xl border border-line bg-surface p-3 md:grid-cols-4">
        <label className="text-sm md:col-span-2">
          {tr.showroom.search}
          <input className="field mt-1" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label className="text-sm">
          {tr.showroom.brand}
          <select className="field mt-1" value={brand} onChange={(event) => setBrand(event.target.value)}>
            <option value="">{tr.showroom.allBrands}</option>
            {brands.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          {tr.showroom.status}
          <select className="field mt-1" value={status} onChange={(event) => setStatus(event.target.value as StatusFilter)}>
            <option value="ALL">{tr.showroom.allStatuses}</option>
            <option value="AVAILABLE">{tr.showroom.available}</option>
            <option value="SOLD">{tr.showroom.sold}</option>
          </select>
        </label>
        <label className="text-sm md:col-span-2">
          {tr.showroom.sort}
          <select className="field mt-1" value={sort} onChange={(event) => setSort(event.target.value as Sort)}>
            <option value="none">{tr.showroom.sortNone}</option>
            <option value="asc">{tr.showroom.sortPriceAsc}</option>
            <option value="desc">{tr.showroom.sortPriceDesc}</option>
          </select>
        </label>
      </div>
      {cars.isPending ? <SkeletonGrid /> : null}
      {cars.isError ? (
        <div className="rounded-xl border border-line bg-surface p-6">
          <p className="font-medium">{tr.showroom.loadError}</p>
          <button type="button" className="btn-primary mt-4" onClick={() => void cars.refetch()}>
            {tr.showroom.retry}
          </button>
        </div>
      ) : null}
      {cars.data && visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-surface px-6 py-12 text-center">
          <p className="text-lg font-medium">{tr.showroom.empty}</p>
          <p className="mt-1 text-muted">{tr.showroom.emptyLead}</p>
          <button
            type="button"
            className="btn-ghost mt-4"
            onClick={() => {
              setQuery('')
              setBrand('')
              setStatus('ALL')
              setSort('none')
            }}
          >
            {tr.showroom.clear}
          </button>
        </div>
      ) : null}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((car) => (
          <li key={car.id}>
            <article className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <Placeholder brand={car.brand} />
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold">
                    {car.brand} {car.model}
                  </h2>
                  <CarStatusBadge status={car.status} />
                </div>
                <p className="mt-1 text-sm text-muted">
                  {car.year} · {formatNumber(car.mileage)} {tr.showroom.mileage}
                </p>
                <p className="text-sm text-muted">
                  {car.fuelType} · {car.transmission}
                </p>
                <p className="mt-3 text-xl font-semibold text-accent">{formatMoney(car.price)}</p>
                {car.status === 'AVAILABLE' ? (
                  <button
                    type="button"
                    className="btn-primary mt-4"
                    onClick={() => {
                      if (!session) {
                        navigate('/login', { state: { from: '/', carId: car.id } })
                        return
                      }
                      setSelected(car)
                    }}
                  >
                    {tr.showroom.buy}
                  </button>
                ) : null}
              </div>
            </article>
          </li>
        ))}
      </ul>
      {dialogCar ? (
        <BuyDialog
          car={dialogCar}
          pending={purchase.isPending}
          onCancel={() => {
            setSelected(null)
            if (returnedCarId != null) {
              navigate('/', { replace: true, state: null })
            }
          }}
          onConfirm={() => purchase.mutate(dialogCar.id)}
        />
      ) : null}
    </section>
  )
}

function Placeholder({ brand }: { brand: string }) {
  const letter = brand.trim().charAt(0).toLocaleUpperCase('tr') || 'A'
  const hue = [...brand].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 40
  return (
    <div
      className="flex h-36 items-center justify-center text-5xl font-semibold text-white"
      style={{ background: `linear-gradient(135deg, hsl(${18 + hue} 42% 32%), hsl(${32 + hue} 36% 48%))` }}
      aria-hidden="true"
    >
      {letter}
    </div>
  )
}

function SkeletonGrid() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => (
        <li key={index} className="overflow-hidden rounded-xl border border-line bg-surface">
          <div className="h-36 animate-pulse bg-line" />
          <div className="space-y-2 p-4">
            <div className="h-4 w-2/3 animate-pulse rounded bg-line" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-line" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-line" />
          </div>
        </li>
      ))}
    </ul>
  )
}
