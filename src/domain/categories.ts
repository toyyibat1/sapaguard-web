/**
 * Spending categories, localised for how young Nigerians actually spend.
 *
 * TypeScript `enum`s are deliberately avoided (the project compiles with
 * `erasableSyntaxOnly`). Instead the data lives in a plain object marked
 * `as const`, and the types are derived from it, so adding a category is a
 * one-line change and the compiler checks every use.
 */

export type SpendGroup = 'everyday' | 'blackTax' | 'savings' | 'income'

interface CategoryMeta {
  label: string
  emoji: string
  color: string
  group: SpendGroup
}

export const CATEGORIES = {
  transport: { label: 'Transport / Bolt & Fuel', emoji: '🚗', color: '#38BDF8', group: 'everyday' },
  data: { label: 'Data & Airtime', emoji: '📶', color: '#8B5CF6', group: 'everyday' },
  chow: { label: 'Chow & Groceries', emoji: '🍲', color: '#F59E0B', group: 'everyday' },
  bills: { label: 'Bills / NEPA', emoji: '⚡', color: '#A3E635', group: 'everyday' },
  family: { label: 'Family Support', emoji: '👨‍👩‍👧', color: '#F43F5E', group: 'blackTax' },
  urgent2k: { label: 'Urgent 2k', emoji: '🆘', color: '#FB7185', group: 'blackTax' },
  owambe: { label: 'Asoebi / Owambe', emoji: '🎉', color: '#F97316', group: 'blackTax' },
  gifts: { label: 'Gifts', emoji: '🎁', color: '#EC4899', group: 'blackTax' },
  japa: { label: 'Savings / Japa Fund', emoji: '✈️', color: '#10B981', group: 'savings' },
  income: { label: 'Salary & Income', emoji: '💼', color: '#22C55E', group: 'income' },
} as const satisfies Record<string, CategoryMeta>

export type CategoryId = keyof typeof CATEGORIES

export const CATEGORY_IDS = Object.keys(CATEGORIES) as CategoryId[]

/** Categories offered when logging money going out. */
export const EXPENSE_CATEGORY_IDS = CATEGORY_IDS.filter((id) => CATEGORIES[id].group !== 'income')

export function isCategoryId(value: string): value is CategoryId {
  return Object.hasOwn(CATEGORIES, value)
}

export const SPEND_GROUP_LABELS: Record<SpendGroup, string> = {
  everyday: 'Everyday',
  blackTax: 'Black Tax & Urgent 2k',
  savings: 'Savings',
  income: 'Income',
}

export const PAYMENT_SOURCES = {
  bankTransfer: 'Bank Transfer',
  cash: 'Cash',
  card: 'Card',
  ussd: 'USSD',
} as const

export type PaymentSource = keyof typeof PAYMENT_SOURCES

export const PAYMENT_SOURCE_IDS = Object.keys(PAYMENT_SOURCES) as PaymentSource[]

export function isPaymentSource(value: string): value is PaymentSource {
  return Object.hasOwn(PAYMENT_SOURCES, value)
}
