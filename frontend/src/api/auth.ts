import { api } from './client.ts'
import type { AuthResponse, LoginRequest, RegisterRequest } from '../types/api.ts'

export function register(body: RegisterRequest): Promise<AuthResponse> {
  return api<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(body),
    auth: false,
  })
}

export function login(body: LoginRequest): Promise<AuthResponse> {
  return api<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(body),
    auth: false,
  })
}
