import type { CategoryId, PaymentSource } from './categories'
import type { Kobo } from './money'

export interface Transaction {
  /** UUID from crypto.randomUUID(); "demo-N" for seeded demo rows. */
  id: string
  title: string
  /** Always positive. Direction comes from `isIncome`. */
  amountKobo: Kobo
  isIncome: boolean
  categoryId: CategoryId
  source: PaymentSource
  /** When the money moved, in epoch milliseconds (indexed for month queries). */
  occurredAt: number
  note?: string
  /** When the row was written, in epoch milliseconds. */
  createdAt: number
}

/** What the form produces: everything except the fields the repository assigns. */
export type NewTransaction = Omit<Transaction, 'id' | 'createdAt'>
