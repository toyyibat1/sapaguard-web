/**
 * Calendar helpers. All work in the user's local time zone, because
 * "this month" means the user's month, not UTC's.
 */

/** A calendar month as 'YYYY-MM'. Zero-padded, so plain string comparison is chronological. */
export type MonthKey = string

const pad = (n: number) => String(n).padStart(2, '0')

const DAY_MS = 24 * 60 * 60 * 1000

export function monthKey(date: Date): MonthKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`
}

export function parseMonthKey(key: MonthKey): { year: number; monthIndex: number } {
  const match = /^(\d{4})-(\d{2})$/.exec(key)
  if (!match) throw new Error(`Invalid month key: ${key}`)
  return { year: Number(match[1]), monthIndex: Number(match[2]) - 1 }
}

/** [start, end) of a month in epoch ms: start inclusive, end exclusive. */
export function monthRange(key: MonthKey): { start: number; end: number } {
  const { year, monthIndex } = parseMonthKey(key)
  return {
    start: new Date(year, monthIndex, 1).getTime(),
    end: new Date(year, monthIndex + 1, 1).getTime(),
  }
}

export function addMonths(key: MonthKey, delta: number): MonthKey {
  const { year, monthIndex } = parseMonthKey(key)
  // The Date constructor rolls month 12 over to January of next year for us.
  return monthKey(new Date(year, monthIndex + delta, 1))
}

/** Day 0 of the next month is the last day of this one. */
export function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate()
}

/**
 * The "now" the Sapa Shield should judge a month by:
 * today for the current month, the last day for a past month
 * (the month is over), and the first day for a future month.
 */
export function referenceDate(key: MonthKey, today: Date): Date {
  const current = monthKey(today)
  if (key === current) return today
  const { year, monthIndex } = parseMonthKey(key)
  return key < current
    ? new Date(year, monthIndex, daysInMonth(year, monthIndex))
    : new Date(year, monthIndex, 1)
}

const monthLabelFormat = new Intl.DateTimeFormat('en-NG', { month: 'long', year: 'numeric' })

export function formatMonth(key: MonthKey): string {
  const { year, monthIndex } = parseMonthKey(key)
  return monthLabelFormat.format(new Date(year, monthIndex, 1))
}

/** epoch ms → 'YYYY-MM-DD' for <input type="date">, in local time. */
export function toDateInputValue(ms: number): string {
  const d = new Date(ms)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/**
 * 'YYYY-MM-DD' → epoch ms at local noon. Noon keeps the date stable even
 * on days with a daylight-saving shift. Returns null for impossible dates
 * such as 2026-02-31, which `new Date` would silently roll into March.
 */
export function fromDateInputValue(value: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const [year, month, day] = [Number(match[1]), Number(match[2]) - 1, Number(match[3])]
  const date = new Date(year, month, day, 12)
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) return null
  return date.getTime()
}

function startOfDay(ms: number): number {
  const d = new Date(ms)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}

const dayLabelFormat = new Intl.DateTimeFormat('en-NG', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})

/** "Today", "Yesterday" or "Mon, 8 Dec". */
export function dayLabel(ms: number, today: Date): string {
  // Math.round absorbs the 23- and 25-hour days around a DST change.
  const daysAgo = Math.round((startOfDay(today.getTime()) - startOfDay(ms)) / DAY_MS)
  if (daysAgo === 0) return 'Today'
  if (daysAgo === 1) return 'Yesterday'
  return dayLabelFormat.format(ms)
}

/** Group items by local calendar day, keeping their existing order. */
export function groupByDay<T>(items: readonly T[], getTime: (item: T) => number): Array<{ day: number; items: T[] }> {
  const groups: Array<{ day: number; items: T[] }> = []
  for (const item of items) {
    const day = startOfDay(getTime(item))
    const last = groups.at(-1)
    if (last && last.day === day) last.items.push(item)
    else groups.push({ day, items: [item] })
  }
  return groups
}
