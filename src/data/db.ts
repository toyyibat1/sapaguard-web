import Dexie, { type EntityTable } from 'dexie'
import type { MonthKey } from '../domain/dates'
import type { Kobo } from '../domain/money'
import type { Transaction } from '../domain/transaction'

/** One row per month the user has set a budget for. */
export interface BudgetRow {
  month: MonthKey
  totalKobo: Kobo
  blackTaxCapKobo: Kobo
}

/** Small key/value store for app flags. */
export interface SettingRow {
  key: string
  value: string
}

export type SapaGuardDB = Dexie & {
  transactions: EntityTable<Transaction, 'id'>
  budgets: EntityTable<BudgetRow, 'month'>
  settings: EntityTable<SettingRow, 'key'>
}

/**
 * The whole "backend": an IndexedDB database in the user's browser.
 *
 * The schema string lists the primary key first, then the fields that get an
 * index. Only indexed fields can be queried with `where()`; the rest of each
 * object is stored but not indexed. To change the schema later, add a
 * `db.version(2)` with an upgrade function, never edit version 1.
 */
export const db = new Dexie('sapaguard') as SapaGuardDB

db.version(1).stores({
  transactions: 'id, occurredAt, categoryId',
  budgets: 'month',
  settings: 'key',
})
