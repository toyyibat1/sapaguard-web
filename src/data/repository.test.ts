/**
 * Runs the real repository against fake-indexeddb (an in-memory
 * implementation of the IndexedDB spec), so queries and indexes are
 * exercised exactly as in a browser.
 */
import { beforeEach, describe, expect, it } from 'vitest'
import type { NewTransaction } from '../domain/transaction'
import { db } from './db'
import {
  addTransaction,
  DEFAULT_BUDGET,
  deleteTransaction,
  ensureDemoData,
  eraseAllData,
  getBudgetForMonth,
  listTransactionsForMonth,
  restoreTransaction,
  setBudget,
  updateTransaction,
} from './repository'

const at = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12).getTime()

const input = (title: string, occurredAt: number): NewTransaction => ({
  title,
  amountKobo: 1_000_00,
  isIncome: false,
  categoryId: 'chow',
  source: 'cash',
  occurredAt,
})

beforeEach(async () => {
  // A brand-new empty database for every test.
  await db.delete()
  await db.open()
})

describe('transactions', () => {
  it('lists only the requested month, newest first', async () => {
    await addTransaction(input('Nov 30', at(2026, 11, 30)))
    await addTransaction(input('Dec 1', at(2026, 12, 1)))
    await addTransaction(input('Dec 20', at(2026, 12, 20)))
    await addTransaction(input('Jan 1', at(2027, 1, 1)))

    const december = await listTransactionsForMonth('2026-12')
    expect(december.map((t) => t.title)).toEqual(['Dec 20', 'Dec 1'])
  })

  it('assigns an id and createdAt on add', async () => {
    const saved = await addTransaction(input('Suya', at(2026, 12, 5)))
    expect(saved.id).toMatch(/^[0-9a-f-]{36}$/)
    expect(saved.createdAt).toBeGreaterThan(0)
  })

  it('updates in place, keeping id and createdAt, and can clear the note', async () => {
    const saved = await addTransaction({ ...input('Suya', at(2026, 12, 5)), note: 'with extra pepper' })
    await updateTransaction(saved.id, { ...input('Suya & drink', at(2026, 12, 5)) })

    const [updated] = await listTransactionsForMonth('2026-12')
    expect(updated).toEqual({ ...input('Suya & drink', at(2026, 12, 5)), id: saved.id, createdAt: saved.createdAt })
  })

  it('can undo a delete by restoring the exact row', async () => {
    const saved = await addTransaction(input('Suya', at(2026, 12, 5)))
    const deleted = await deleteTransaction(saved.id)
    expect(await listTransactionsForMonth('2026-12')).toHaveLength(0)

    await restoreTransaction(deleted!)
    expect(await listTransactionsForMonth('2026-12')).toEqual([saved])
  })
})

describe('budgets', () => {
  it('falls back to the default when nothing is set', async () => {
    expect(await getBudgetForMonth('2026-12')).toEqual({ month: '2026-12', ...DEFAULT_BUDGET, source: 'default' })
  })

  it('carries the most recent earlier budget forward', async () => {
    await setBudget('2026-09', 100_000_00, 10_000_00)
    await setBudget('2026-10', 200_000_00, 20_000_00)
    await setBudget('2027-02', 999_000_00, 99_000_00) // later month: must be ignored

    expect(await getBudgetForMonth('2026-12')).toEqual({
      month: '2026-12',
      totalKobo: 200_000_00,
      blackTaxCapKobo: 20_000_00,
      source: 'inherited',
    })
  })

  it("prefers the month's own budget", async () => {
    await setBudget('2026-10', 200_000_00, 20_000_00)
    await setBudget('2026-12', 300_000_00, 30_000_00)
    expect(await getBudgetForMonth('2026-12')).toMatchObject({ totalKobo: 300_000_00, source: 'set' })
  })
})

describe('demo data', () => {
  it('seeds once, even when called twice at the same time', async () => {
    const today = new Date(2026, 11, 13)
    await Promise.all([ensureDemoData(today), ensureDemoData(today)])
    const count = await db.transactions.count()
    expect(count).toBeGreaterThan(0)

    await ensureDemoData(today)
    expect(await db.transactions.count()).toBe(count)
  })

  it('does not come back after the user erases everything', async () => {
    await ensureDemoData()
    await eraseAllData()
    await ensureDemoData()
    expect(await db.transactions.count()).toBe(0)
  })
})
