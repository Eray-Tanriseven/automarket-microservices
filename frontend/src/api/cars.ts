import { api } from './client.ts'
import type { Car, CarCreateRequest } from '../types/api.ts'

export function fetchCars(): Promise<Car[]> {
  return api<Car[]>('/api/cars', { auth: false })
}

export function createCar(body: CarCreateRequest): Promise<Car> {
  return api<Car>('/api/cars', { method: 'POST', body: JSON.stringify(body) })
}
