/**
 * The only module that talks to the database. Components never touch `db`
 * directly: they call these functions (writes) or the hooks in
 * src/hooks (reads). Swapping IndexedDB for a server later means
 * rewriting this file, not the UI.
 */
import { monthRange, type MonthKey } from '../domain/dates'
import { nairaToKobo, type Kobo } from '../domain/money'
import type { NewTransaction, Transaction } from '../domain/transaction'
import { db } from './db'
import { buildDemoTransactions } from './seed'

// ---------------------------------------------------------------- transactions

/** A month's transactions, newest first. Uses the `occurredAt` index. */
export function listTransactionsForMonth(month: MonthKey): Promise<Transaction[]> {
  const { start, end } = monthRange(month)
  return db.transactions.where('occurredAt').between(start, end, true, false).reverse().toArray()
}

export async function addTransaction(input: NewTransaction): Promise<Transaction> {
  const transaction: Transaction = { ...input, id: crypto.randomUUID(), createdAt: Date.now() }
  await db.transactions.add(transaction)
  return transaction
}

export async function updateTransaction(id: string, input: NewTransaction): Promise<void> {
  const existing = await db.transactions.get(id)
  if (!existing) throw new Error(`Transaction ${id} not found`)
  // put() replaces the whole row, so clearing the note really clears it.
  await db.transactions.put({ ...input, id, createdAt: existing.createdAt })
}

/** Deletes and returns the row, so the caller can offer "Undo". */
export async function deleteTransaction(id: string): Promise<Transaction | undefined> {
  return db.transaction('rw', db.transactions, async () => {
    const existing = await db.transactions.get(id)
    await db.transactions.delete(id)
    return existing
  })
}

/** Undo for delete: puts the exact row back, same id and timestamps. */
export async function restoreTransaction(transaction: Transaction): Promise<void> {
  await db.transactions.put(transaction)
}

// --------------------------------------------------------------------- budgets

export const DEFAULT_BUDGET = {
  totalKobo: nairaToKobo(250_000),
  blackTaxCapKobo: nairaToKobo(60_000),
} as const

/** Where a month's budget came from, so the UI can say so. */
export type BudgetSource = 'set' | 'inherited' | 'default'

export interface MonthBudget {
  month: MonthKey
  totalKobo: Kobo
  blackTaxCapKobo: Kobo
  source: BudgetSource
}

/**
 * A month uses its own budget if one was set, otherwise the most recent
 * earlier budget carries forward, otherwise the default. 'YYYY-MM' keys sort
 * chronologically as strings, so "most recent earlier" is an index range.
 */
export async function getBudgetForMonth(month: MonthKey): Promise<MonthBudget> {
  const own = await db.budgets.get(month)
  if (own) return { ...own, source: 'set' }

  const previous = await db.budgets.where('month').below(month).last()
  if (previous) return { ...previous, month, source: 'inherited' }

  return { month, ...DEFAULT_BUDGET, source: 'default' }
}

export async function setBudget(month: MonthKey, totalKobo: Kobo, blackTaxCapKobo: Kobo): Promise<void> {
  await db.budgets.put({ month, totalKobo, blackTaxCapKobo })
}

// ------------------------------------------------------------------- demo data

const SEEDED_KEY = 'demoSeededAt'

/**
 * Seed demo data once, on first visit. The flag (rather than "is the table
 * empty?") means a user who deletes every transaction does not get the
 * demo back. Running inside one transaction makes the check-then-write
 * atomic, so React StrictMode calling this twice cannot double-seed.
 */
export async function ensureDemoData(today = new Date()): Promise<void> {
  await db.transaction('rw', db.transactions, db.settings, async () => {
    if (await db.settings.get(SEEDED_KEY)) return
    await db.transactions.bulkPut(buildDemoTransactions(today))
    await db.settings.put({ key: SEEDED_KEY, value: today.toISOString() })
  })
}

/** Wipe everything and load a fresh demo month. */
export async function resetDemoData(today = new Date()): Promise<void> {
  await db.transaction('rw', db.transactions, db.budgets, db.settings, async () => {
    await db.transactions.clear()
    await db.budgets.clear()
    await db.settings.delete(SEEDED_KEY)
  })
  await ensureDemoData(today)
}

/** Wipe everything and keep it empty (the seeded flag stays set). */
export async function eraseAllData(): Promise<void> {
  await db.transaction('rw', db.transactions, db.budgets, async () => {
    await db.transactions.clear()
    await db.budgets.clear()
  })
}
