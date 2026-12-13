/**
 * Money helpers.
 *
 * Every amount in SapaGuard is stored as an integer number of kobo
 * (₦1 = 100 kobo). Integers add and subtract exactly; floats do not
 * (0.1 + 0.2 === 0.30000000000000004). We only divide by 100 at the very
 * edge, when formatting for display.
 */

/** An integer amount of kobo. A type alias documents intent at call sites. */
export type Kobo = number

export const KOBO_PER_NAIRA = 100

/** Largest amount a single transaction may hold: ₦1 billion. */
export const MAX_AMOUNT_KOBO: Kobo = 1_000_000_000 * KOBO_PER_NAIRA

const fullFormat = new Intl.NumberFormat('en-NG', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const compactFormat = new Intl.NumberFormat('en-NG', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

const sign = (kobo: Kobo) => (kobo < 0 ? '-' : '')

/** 1550000 → "₦15,500.00" */
export function formatNaira(kobo: Kobo): string {
  return `${sign(kobo)}₦${fullFormat.format(Math.abs(kobo) / KOBO_PER_NAIRA)}`
}

/** 1550000 → "₦15.5K". Used where space is tight (bars, chips). */
export function formatNairaCompact(kobo: Kobo): string {
  return `${sign(kobo)}₦${compactFormat.format(Math.abs(kobo) / KOBO_PER_NAIRA)}`
}

/** Convert a whole-naira constant (seed data, defaults) to kobo. */
export function nairaToKobo(naira: number): Kobo {
  return Math.round(naira * KOBO_PER_NAIRA)
}

/**
 * Parse what a user typed ("15,500.5", "₦ 2000", "40") into kobo
 * without ever going through a float, so "0.29" is exactly 29 kobo.
 *
 * Returns null for anything that is not a non-negative amount with
 * at most two decimal places.
 */
export function parseNairaInput(input: string): Kobo | null {
  const cleaned = input.replace(/[₦,\s]/g, '')
  const match = /^(\d+)(?:\.(\d{0,2}))?$/.exec(cleaned)
  if (!match) return null

  const naira = Number(match[1])
  const kobo = Number((match[2] ?? '').padEnd(2, '0'))
  const total = naira * KOBO_PER_NAIRA + kobo

  return Number.isSafeInteger(total) ? total : null
}

/** Show a kobo amount in an <input> the way a person would type it: "15500.5" → "15500.50". */
export function koboToInputValue(kobo: Kobo): string {
  const naira = Math.trunc(kobo / KOBO_PER_NAIRA)
  const rest = kobo % KOBO_PER_NAIRA
  return rest === 0 ? String(naira) : `${naira}.${String(rest).padStart(2, '0')}`
}
