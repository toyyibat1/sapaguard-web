import {
  EXPENSE_CATEGORY_IDS,
  isCategoryId,
  isPaymentSource,
  type CategoryId,
  type PaymentSource,
} from '../../domain/categories'
import { fromDateInputValue, toDateInputValue } from '../../domain/dates'
import { koboToInputValue, MAX_AMOUNT_KOBO, parseNairaInput } from '../../domain/money'
import type { NewTransaction, Transaction } from '../../domain/transaction'

export type TransactionKind = 'expense' | 'income'

/** Raw form state: strings, exactly as the inputs hold them. */
export interface TransactionFormValues {
  kind: TransactionKind
  title: string
  amount: string
  categoryId: string
  source: string
  date: string
  note: string
}

export type TransactionFormErrors = Partial<Record<keyof TransactionFormValues, string>>

export type ValidationResult =
  | { ok: true; value: NewTransaction }
  | { ok: false; errors: TransactionFormErrors }

export const TITLE_MAX_LENGTH = 60
export const NOTE_MAX_LENGTH = 200

const DEFAULT_EXPENSE_CATEGORY: CategoryId = EXPENSE_CATEGORY_IDS[0] ?? 'chow'

/** Initial values: blank for a new entry, or pre-filled from an existing one. */
export function toFormValues(existing: Transaction | undefined, today: Date): TransactionFormValues {
  if (!existing) {
    return {
      kind: 'expense',
      title: '',
      amount: '',
      categoryId: DEFAULT_EXPENSE_CATEGORY,
      source: 'bankTransfer',
      date: toDateInputValue(today.getTime()),
      note: '',
    }
  }
  return {
    kind: existing.isIncome ? 'income' : 'expense',
    title: existing.title,
    amount: koboToInputValue(existing.amountKobo),
    categoryId: existing.categoryId,
    source: existing.source,
    date: toDateInputValue(existing.occurredAt),
    note: existing.note ?? '',
  }
}

/**
 * Turn raw strings into a typed NewTransaction, or explain what is wrong
 * field by field. A discriminated union (`ok: true | false`) means the
 * caller cannot reach `value` without checking `ok` first.
 *
 * `existing` lets an edit keep its original time of day when the date
 * was not changed.
 */
export function validateTransactionForm(
  values: TransactionFormValues,
  existing?: Transaction,
): ValidationResult {
  const errors: TransactionFormErrors = {}

  const title = values.title.trim()
  if (!title) errors.title = 'Give it a name, e.g. "Bolt to Yaba".'
  else if (title.length > TITLE_MAX_LENGTH) errors.title = `Keep it under ${TITLE_MAX_LENGTH} characters.`

  const amountKobo = parseNairaInput(values.amount)
  if (values.amount.trim() === '') errors.amount = 'Enter an amount.'
  else if (amountKobo === null) errors.amount = 'Use numbers only, with up to 2 decimal places.'
  else if (amountKobo === 0) errors.amount = 'Amount must be more than ₦0.'
  else if (amountKobo > MAX_AMOUNT_KOBO) errors.amount = 'That is more than ₦1 billion. Abeg, check am.'

  const isIncome = values.kind === 'income'
  const categoryId: string = isIncome ? 'income' : values.categoryId
  if (!isCategoryId(categoryId) || (!isIncome && categoryId === 'income')) {
    errors.categoryId = 'Pick a category.'
  }

  if (!isPaymentSource(values.source)) errors.source = 'Pick how you paid.'

  let occurredAt = fromDateInputValue(values.date)
  if (occurredAt === null) errors.date = 'Pick a valid date.'
  else if (existing && values.date === toDateInputValue(existing.occurredAt)) occurredAt = existing.occurredAt

  const note = values.note.trim()
  if (note.length > NOTE_MAX_LENGTH) errors.note = `Keep notes under ${NOTE_MAX_LENGTH} characters.`

  if (Object.keys(errors).length > 0) return { ok: false, errors }

  return {
    ok: true,
    value: {
      title,
      // The checks above guarantee these; the casts only tell TypeScript.
      amountKobo: amountKobo as number,
      isIncome,
      categoryId: categoryId as CategoryId,
      source: values.source as PaymentSource,
      occurredAt: occurredAt as number,
      ...(note ? { note } : {}),
    },
  }
}
