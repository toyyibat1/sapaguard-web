import { describe, expect, it } from 'vitest'
import type { Transaction } from '../../domain/transaction'
import { toFormValues, validateTransactionForm, type TransactionFormValues } from './transactionValidation'

const today = new Date(2026, 11, 13, 9)

const valid: TransactionFormValues = {
  kind: 'expense',
  title: '  Bolt to Yaba ',
  amount: '4,500',
  categoryId: 'transport',
  source: 'card',
  date: '2026-12-13',
  note: '',
}

describe('validateTransactionForm', () => {
  it('turns valid strings into a typed transaction', () => {
    const result = validateTransactionForm(valid)
    expect(result).toEqual({
      ok: true,
      value: {
        title: 'Bolt to Yaba',
        amountKobo: 4_500_00,
        isIncome: false,
        categoryId: 'transport',
        source: 'card',
        occurredAt: new Date(2026, 11, 13, 12).getTime(),
      },
    })
  })

  it('reports every problem at once, per field', () => {
    const result = validateTransactionForm({ ...valid, title: ' ', amount: 'abc', source: 'crypto', date: '' })
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(Object.keys(result.errors).sort()).toEqual(['amount', 'date', 'source', 'title'])
  })

  it('rejects zero and absurd amounts', () => {
    expect(validateTransactionForm({ ...valid, amount: '0' }).ok).toBe(false)
    expect(validateTransactionForm({ ...valid, amount: '2000000000' }).ok).toBe(false)
  })

  it('files income under the income category whatever was selected', () => {
    const result = validateTransactionForm({ ...valid, kind: 'income', categoryId: 'chow' })
    expect(result.ok && result.value).toMatchObject({ isIncome: true, categoryId: 'income' })
  })

  it('does not allow the income category on an expense', () => {
    expect(validateTransactionForm({ ...valid, categoryId: 'income' }).ok).toBe(false)
  })

  it('keeps a note only when there is one', () => {
    const result = validateTransactionForm({ ...valid, note: '  shared ride ' })
    expect(result.ok && result.value.note).toBe('shared ride')
  })

  it('keeps the original time when an edit leaves the date alone', () => {
    const existing: Transaction = {
      id: 'x',
      title: 'Bolt',
      amountKobo: 1,
      isIncome: false,
      categoryId: 'transport',
      source: 'card',
      occurredAt: new Date(2026, 11, 13, 8, 15).getTime(),
      createdAt: 0,
    }
    const result = validateTransactionForm(toFormValues(existing, today), existing)
    expect(result.ok && result.value.occurredAt).toBe(existing.occurredAt)
  })
})

describe('toFormValues', () => {
  it('starts a new entry as an expense dated today', () => {
    expect(toFormValues(undefined, today)).toMatchObject({ kind: 'expense', amount: '', date: '2026-12-13' })
  })
})
