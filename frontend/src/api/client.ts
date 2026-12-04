export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string>

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

type ErrorBody = {
  status?: number
  error?: string
  message?: string
}

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? ''

let readToken: () => string | null = () => null
let onUnauthorized: (() => void) | null = null

export function bindAuth(reader: () => string | null, unauthorized: () => void): void {
  readToken = reader
  onUnauthorized = unauthorized
}

export async function api<T>(path: string, init: RequestInit & { auth?: boolean } = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body != null && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  headers.set('Accept', 'application/json')
  const useAuth = init.auth !== false
  if (useAuth) {
    const token = readToken()
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
  }
  const response = await fetch(`${baseUrl}${path}`, { ...init, headers })
  if (response.ok) {
    if (response.status === 204) {
      return undefined as T
    }
    return (await response.json()) as T
  }
  const error = await readError(response)
  if (response.status === 401 && useAuth) {
    onUnauthorized?.()
  }
  throw error
}

async function readError(response: Response): Promise<ApiError> {
  let message = response.statusText || 'İstek başarısız'
  try {
    const body = (await response.json()) as ErrorBody
    if (typeof body.message === 'string' && body.message.length > 0) {
      message = body.message
    }
  } catch {
    /* non-JSON body */
  }
  return new ApiError(response.status, message, parseFieldErrors(message))
}

function parseFieldErrors(message: string): Record<string, string> {
  const fields: Record<string, string> = {}
  for (const part of message.split(/,\s+(?=[A-Za-z][\w]*:\s)/)) {
    const splitAt = part.indexOf(': ')
    if (splitAt > 0) {
      fields[part.slice(0, splitAt)] = part.slice(splitAt + 2)
    }
  }
  return fields
}
