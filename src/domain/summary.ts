import { CATEGORIES, type CategoryId } from './categories'
import type { Kobo } from './money'
import type { Transaction } from './transaction'

export interface CategoryTotal {
  categoryId: CategoryId
  kobo: Kobo
}

export interface MonthSummary {
  incomeKobo: Kobo
  /** Everything that left the wallet, savings included. */
  outflowKobo: Kobo
  /** income - outflow. */
  balanceKobo: Kobo
  /** Outflow minus savings: what counts against the budget. */
  budgetSpentKobo: Kobo
  blackTaxSpentKobo: Kobo
  savedKobo: Kobo
  /** Budget spending per category, largest first (feeds the donut). */
  byCategory: CategoryTotal[]
}

/**
 * Roll one month of transactions up into the numbers the dashboard shows.
 * Savings (Japa Fund) is money moved, not money spent, so it lowers your
 * balance but does not count against the budget.
 */
export function summarizeMonth(transactions: readonly Transaction[]): MonthSummary {
  let incomeKobo = 0
  let outflowKobo = 0
  let budgetSpentKobo = 0
  let blackTaxSpentKobo = 0
  let savedKobo = 0
  const perCategory = new Map<CategoryId, Kobo>()

  for (const tx of transactions) {
    if (tx.isIncome) {
      incomeKobo += tx.amountKobo
      continue
    }

    outflowKobo += tx.amountKobo
    const group = CATEGORIES[tx.categoryId].group

    if (group === 'savings') {
      savedKobo += tx.amountKobo
      continue
    }

    budgetSpentKobo += tx.amountKobo
    if (group === 'blackTax') blackTaxSpentKobo += tx.amountKobo
    perCategory.set(tx.categoryId, (perCategory.get(tx.categoryId) ?? 0) + tx.amountKobo)
  }

  const byCategory = [...perCategory]
    .map(([categoryId, kobo]) => ({ categoryId, kobo }))
    .sort((a, b) => b.kobo - a.kobo)

  return {
    incomeKobo,
    outflowKobo,
    balanceKobo: incomeKobo - outflowKobo,
    budgetSpentKobo,
    blackTaxSpentKobo,
    savedKobo,
    byCategory,
  }
}
