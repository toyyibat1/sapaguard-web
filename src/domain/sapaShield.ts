import { daysInMonth } from './dates'
import type { Kobo } from './money'

/**
 * Sapa Shield: "are you spending faster than the month is passing?"
 *
 * If 40% of the month has gone and you have used 40% of your budget,
 * you are on pace. Used 50%? You're slightly ahead of the calendar (medium).
 * Used 70%? Sapa is coming (high).
 */

export type SapaRisk = 'low' | 'medium' | 'high'
export type CapLevel = 'ok' | 'near' | 'over'

/** How far ahead of the calendar spending may run before risk turns "high". */
export const MEDIUM_RISK_TOLERANCE = 0.15
/** Black Tax cap shows a warning from 80% used. */
export const CAP_WARNING_RATIO = 0.8
/** Ratios are capped so a huge overspend can't break the bars. */
export const MAX_RATIO = 1.5

export interface ShieldInput {
  budgetKobo: Kobo
  /** Budget spending only: savings moves are excluded upstream. */
  spentKobo: Kobo
  blackTaxSpentKobo: Kobo
  blackTaxCapKobo: Kobo
  now: Date
}

export interface ShieldResult {
  risk: SapaRisk
  /** Share of the budget used, 0–MAX_RATIO. */
  usedRatio: number
  /** Share of the month gone, 0–1 (day 1 of 30 → 1/30). */
  elapsedRatio: number
  /** Negative when over budget. */
  remainingKobo: Kobo
  /** Including today. */
  daysLeft: number
  /** What you can spend per day to finish the month on budget. */
  perDayKobo: Kobo
  blackTaxRatio: number
  blackTaxLevel: CapLevel
}

/** part / whole, safe for a zero or negative budget, capped at MAX_RATIO. */
export function safeRatio(part: number, whole: number): number {
  if (whole <= 0) return part > 0 ? MAX_RATIO : 0
  return Math.min(Math.max(part / whole, 0), MAX_RATIO)
}

export function assessSapaRisk(input: ShieldInput): ShieldResult {
  const { budgetKobo, spentKobo, blackTaxSpentKobo, blackTaxCapKobo, now } = input

  const totalDays = daysInMonth(now.getFullYear(), now.getMonth())
  const today = now.getDate()
  const daysLeft = totalDays - today + 1
  const elapsedRatio = today / totalDays

  const usedRatio = safeRatio(spentKobo, budgetKobo)
  const remainingKobo = budgetKobo - spentKobo
  // Floor, so following the suggestion can never push you over budget.
  const perDayKobo = remainingKobo > 0 ? Math.floor(remainingKobo / daysLeft) : 0

  let risk: SapaRisk
  if (usedRatio >= 1 || usedRatio > elapsedRatio + MEDIUM_RISK_TOLERANCE) risk = 'high'
  else if (usedRatio > elapsedRatio) risk = 'medium'
  else risk = 'low'

  const blackTaxRatio = safeRatio(blackTaxSpentKobo, blackTaxCapKobo)
  const blackTaxLevel: CapLevel =
    blackTaxRatio >= 1 ? 'over' : blackTaxRatio >= CAP_WARNING_RATIO ? 'near' : 'ok'

  return {
    risk,
    usedRatio,
    elapsedRatio,
    remainingKobo,
    daysLeft,
    perDayKobo,
    blackTaxRatio,
    blackTaxLevel,
  }
}

export const RISK_LABELS: Record<SapaRisk, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export function shieldHeadline({ risk, usedRatio }: ShieldResult): string {
  if (usedRatio >= 1) return 'Sapa don land. Pause the spending.'
  switch (risk) {
    case 'low':
      return "You're doing well, big spender 💚"
    case 'medium':
      return 'Omo, chill on the dispatch riders.'
    case 'high':
      return 'Red alert: Sapa is approaching.'
  }
}

export function blackTaxMessage(level: CapLevel): string | null {
  switch (level) {
    case 'over':
      return "Black Tax cap don burst. Family will understand, your account won't. 😮‍💨"
    case 'near':
      return 'Omo, chill on the Urgent 2ks, cap dey near.'
    case 'ok':
      return null
  }
}
