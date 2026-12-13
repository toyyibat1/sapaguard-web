import { describe, expect, it } from 'vitest'
import { assessSapaRisk, safeRatio, shieldHeadline, type ShieldInput } from './sapaShield'

// November 2026 has 30 days, which keeps the arithmetic easy to read.
const base: ShieldInput = {
  budgetKobo: 300_000_00, // ₦300,000
  spentKobo: 0,
  blackTaxSpentKobo: 0,
  blackTaxCapKobo: 60_000_00, // ₦60,000
  now: new Date(2026, 10, 15), // day 15 of 30 → 50% of the month gone
}

const assess = (overrides: Partial<ShieldInput>) => assessSapaRisk({ ...base, ...overrides })

describe('assessSapaRisk', () => {
  it('measures how far through the month we are', () => {
    const result = assess({})
    expect(result.elapsedRatio).toBe(0.5)
    expect(result.daysLeft).toBe(16) // today counts as a day left
  })

  it('is low when spending is at or behind the calendar', () => {
    expect(assess({ spentKobo: 150_000_00 }).risk).toBe('low') // exactly 50%
    expect(assess({ spentKobo: 90_000_00 }).risk).toBe('low')
  })

  it('is medium when slightly ahead of the calendar', () => {
    expect(assess({ spentKobo: 180_000_00 }).risk).toBe('medium') // 60% vs 50%
    expect(assess({ spentKobo: 195_000_00 }).risk).toBe('medium') // 65%: the edge
  })

  it('is high when well ahead of the calendar', () => {
    expect(assess({ spentKobo: 210_000_00 }).risk).toBe('high') // 70% vs 50%
  })

  it('is high once the budget is used up, even on the last day', () => {
    expect(assess({ spentKobo: 300_000_00, now: new Date(2026, 10, 30) }).risk).toBe('high')
  })

  it('works out a daily allowance that cannot overshoot', () => {
    const result = assess({ spentKobo: 100_000_00 })
    expect(result.remainingKobo).toBe(200_000_00)
    expect(result.perDayKobo).toBe(Math.floor(200_000_00 / 16))
    expect(result.perDayKobo * result.daysLeft).toBeLessThanOrEqual(result.remainingKobo)
  })

  it('reports overspending as negative remaining and no allowance', () => {
    const result = assess({ spentKobo: 350_000_00 })
    expect(result.remainingKobo).toBe(-50_000_00)
    expect(result.perDayKobo).toBe(0)
  })

  it('grades the Black Tax cap', () => {
    expect(assess({ blackTaxSpentKobo: 30_000_00 }).blackTaxLevel).toBe('ok')
    expect(assess({ blackTaxSpentKobo: 48_000_00 }).blackTaxLevel).toBe('near') // 80%
    expect(assess({ blackTaxSpentKobo: 60_000_00 }).blackTaxLevel).toBe('over')
  })
})

describe('safeRatio', () => {
  it('handles a zero budget without dividing by zero', () => {
    expect(safeRatio(0, 0)).toBe(0)
    expect(safeRatio(500, 0)).toBe(1.5)
  })

  it('caps very large ratios', () => {
    expect(safeRatio(10, 1)).toBe(1.5)
  })
})

describe('shieldHeadline', () => {
  it('gets louder as the risk rises', () => {
    expect(shieldHeadline(assess({ spentKobo: 0 }))).toMatch(/doing well/)
    expect(shieldHeadline(assess({ spentKobo: 180_000_00 }))).toMatch(/chill/)
    expect(shieldHeadline(assess({ spentKobo: 250_000_00 }))).toMatch(/Red alert/)
    expect(shieldHeadline(assess({ spentKobo: 300_000_00 }))).toMatch(/Sapa don land/)
  })
})
