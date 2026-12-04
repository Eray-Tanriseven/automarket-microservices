export function isTokenExpired(token: string): boolean {
  const exp = readExpiry(token)
  if (exp == null) {
    return true
  }
  return exp * 1000 <= Date.now()
}

function readExpiry(token: string): number | null {
  try {
    const segment = token.split('.')[1]
    if (!segment) {
      return null
    }
    const json = JSON.parse(atob(segment.replace(/-/g, '+').replace(/_/g, '/'))) as { exp?: unknown }
    return typeof json.exp === 'number' ? json.exp : null
  } catch {
    return null
  }
}
