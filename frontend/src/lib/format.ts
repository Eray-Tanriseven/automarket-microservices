import { currency } from '../content/tr.ts'

const money = new Intl.NumberFormat('tr-TR', { style: 'currency', currency })
const number = new Intl.NumberFormat('tr-TR')
const dateTime = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })

export function formatMoney(value: number): string {
  return money.format(value)
}

export function formatNumber(value: number): string {
  return number.format(value)
}

export function formatDate(value: string): string {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) {
    return value
  }
  return dateTime.format(parsed)
}
