import { describe, expect, it } from 'vitest'
import type { CategoryId } from './categories'
import { summarizeMonth } from './summary'
import type { Transaction } from './transaction'

let nextId = 0
function tx(categoryId: CategoryId, amountKobo: number, isIncome = false): Transaction {
  nextId += 1
  return {
    id: String(nextId),
    title: categoryId,
    amountKobo,
    isIncome,
    categoryId,
    source: 'cash',
    occurredAt: 0,
    createdAt: 0,
  }
}

describe('summarizeMonth', () => {
  const summary = summarizeMonth([
    tx('income', 320_000_00, true),
    tx('chow', 3_800_00),
    tx('chow', 28_500_00),
    tx('transport', 4_500_00),
    tx('family', 35_000_00),
    tx('urgent2k', 2_000_00),
    tx('japa', 50_000_00),
  ])

  it('adds up money in and money out', () => {
    expect(summary.incomeKobo).toBe(320_000_00)
    expect(summary.outflowKobo).toBe(123_800_00)
    expect(summary.balanceKobo).toBe(196_200_00)
  })

  it('treats savings as moved, not spent', () => {
    expect(summary.savedKobo).toBe(50_000_00)
    expect(summary.budgetSpentKobo).toBe(73_800_00)
  })

  it('totals the Black Tax group', () => {
    expect(summary.blackTaxSpentKobo).toBe(37_000_00)
  })

  it('breaks spending down by category, largest first, without savings or income', () => {
    expect(summary.byCategory).toEqual([
      { categoryId: 'family', kobo: 35_000_00 },
      { categoryId: 'chow', kobo: 32_300_00 },
      { categoryId: 'transport', kobo: 4_500_00 },
      { categoryId: 'urgent2k', kobo: 2_000_00 },
    ])
  })

  it('returns zeros for an empty month', () => {
    expect(summarizeMonth([])).toMatchObject({ balanceKobo: 0, budgetSpentKobo: 0, byCategory: [] })
  })
})
