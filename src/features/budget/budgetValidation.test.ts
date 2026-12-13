import { describe, expect, it } from 'vitest'
import { validateBudgetForm } from './budgetValidation'

describe('validateBudgetForm', () => {
  it('accepts a budget with a smaller Black Tax cap', () => {
    expect(validateBudgetForm({ total: '250,000', blackTaxCap: '60000' })).toEqual({
      ok: true,
      value: { totalKobo: 250_000_00, blackTaxCapKobo: 60_000_00 },
    })
  })

  it('allows a ₦0 cap but not a ₦0 budget', () => {
    expect(validateBudgetForm({ total: '100000', blackTaxCap: '0' }).ok).toBe(true)
    expect(validateBudgetForm({ total: '0', blackTaxCap: '0' }).ok).toBe(false)
  })

  it('rejects a cap bigger than the budget', () => {
    const result = validateBudgetForm({ total: '50000', blackTaxCap: '60000' })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.errors.blackTaxCap).toMatch(/cannot be bigger/)
  })
})
