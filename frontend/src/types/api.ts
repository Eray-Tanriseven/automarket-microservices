export type Role = 'USER' | 'ADMIN'

export type CarStatus = 'AVAILABLE' | 'SOLD'

export type OrderStatus = 'COMPLETED' | 'FAILED'

export type AuthResponse = {
  token: string
  email: string
  fullName: string
  role: Role
}

export type RegisterRequest = {
  fullName: string
  email: string
  password: string
}

export type LoginRequest = {
  email: string
  password: string
}

export type Car = {
  id: number
  brand: string
  model: string
  year: number
  price: number
  mileage: number
  fuelType: string
  transmission: string
  status: CarStatus
  createdAt: string
}

export type CarCreateRequest = {
  brand: string
  model: string
  year: number
  price: number
  mileage: number
  fuelType: string
  transmission: string
}

export type Order = {
  id: number
  carId: number
  buyerEmail: string
  price: number
  status: OrderStatus
  createdAt: string
}

export type Session = {
  token: string
  email: string
  fullName: string
  role: Role
}
