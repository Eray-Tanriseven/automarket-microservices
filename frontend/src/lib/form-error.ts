import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { ApiError } from '../api/client.ts'
import { tr } from '../content/tr.ts'

export function applyApiError<T extends FieldValues>(setError: UseFormSetError<T>, error: unknown): void {
  if (!(error instanceof ApiError)) {
    setError('root', { message: tr.showroom.loadError })
    return
  }
  let assigned = false
  for (const [field, message] of Object.entries(error.fieldErrors)) {
    setError(field as Path<T>, { message })
    assigned = true
  }
  if (!assigned) {
    setError('root', { message: error.message })
  }
}
