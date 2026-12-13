import { useLiveQuery } from 'dexie-react-hooks'
import { getBudgetForMonth, listTransactionsForMonth } from '../data/repository'
import type { MonthKey } from '../domain/dates'

/**
 * Live reads. `useLiveQuery` runs the query, remembers which tables and
 * index ranges it read, and re-runs it whenever a write touches them
 * (in this tab or another). So after `addTransaction()` the list,
 * totals and chart update by themselves: the database is the single
 * source of truth and no extra state library is needed.
 *
 * Both return `undefined` while the first read is in flight.
 */
export function useMonthTransactions(month: MonthKey) {
  return useLiveQuery(() => listTransactionsForMonth(month), [month])
}

export function useMonthBudget(month: MonthKey) {
  return useLiveQuery(() => getBudgetForMonth(month), [month])
}
