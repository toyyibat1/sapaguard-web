import { MAX_AMOUNT_KOBO, parseNairaInput, type Kobo } from '../../domain/money'

export interface BudgetFormValues {
  total: string
  blackTaxCap: string
}

export type BudgetFormResult =
  | { ok: true; value: { totalKobo: Kobo; blackTaxCapKobo: Kobo } }
  | { ok: false; errors: Partial<Record<keyof BudgetFormValues, string>> }

export function validateBudgetForm(values: BudgetFormValues): BudgetFormResult {
  const errors: Partial<Record<keyof BudgetFormValues, string>> = {}

  const totalKobo = parseNairaInput(values.total)
  if (totalKobo === null || totalKobo === 0) errors.total = 'Enter a budget above ₦0.'
  else if (totalKobo > MAX_AMOUNT_KOBO) errors.total = 'Keep it under ₦1 billion.'

  const blackTaxCapKobo = parseNairaInput(values.blackTaxCap)
  if (blackTaxCapKobo === null) errors.blackTaxCap = 'Enter an amount (₦0 is allowed).'
  else if (totalKobo !== null && blackTaxCapKobo > totalKobo) {
    errors.blackTaxCap = 'The Black Tax cap is part of your budget, so it cannot be bigger than it.'
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors }
  return { ok: true, value: { totalKobo: totalKobo as Kobo, blackTaxCapKobo: blackTaxCapKobo as Kobo } }
}
