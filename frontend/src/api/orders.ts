import { api } from './client.ts'
import type { Order } from '../types/api.ts'

export function createOrder(carId: number): Promise<Order> {
  return api<Order>('/api/orders', { method: 'POST', body: JSON.stringify({ carId }) })
}

export function fetchMyOrders(): Promise<Order[]> {
  return api<Order[]>('/api/orders/my')
}
