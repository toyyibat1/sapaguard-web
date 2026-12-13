import { useState, type FormEvent } from 'react'
import { Field, inputClass } from '../../components/Field'
import type { MonthBudget } from '../../data/repository'
import { formatMonth } from '../../domain/dates'
import { koboToInputValue, type Kobo } from '../../domain/money'
import { validateBudgetForm, type BudgetFormValues } from './budgetValidation'

interface BudgetFormProps {
  budget: MonthBudget
  onSubmit: (totalKobo: Kobo, blackTaxCapKobo: Kobo) => Promise<void>
  onCancel: () => void
}

export function BudgetForm({ budget, onSubmit, onCancel }: BudgetFormProps) {
  const [values, setValues] = useState<BudgetFormValues>({
    total: koboToInputValue(budget.totalKobo),
    blackTaxCap: koboToInputValue(budget.blackTaxCapKobo),
  })
  const [errors, setErrors] = useState<Partial<Record<keyof BudgetFormValues, string>>>({})

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const result = validateBudgetForm(values)
    if (!result.ok) return setErrors(result.errors)
    await onSubmit(result.value.totalKobo, result.value.blackTaxCapKobo)
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm opacity-70">
        For {formatMonth(budget.month)}. Later months keep using it until you change it.
      </p>

      <Field label="Monthly budget (₦)" error={errors.total} hint="Everything except savings counts against this.">
        {(a11y) => (
          <input
            {...a11y}
            inputMode="decimal"
            value={values.total}
            onChange={(e) => setValues((v) => ({ ...v, total: e.target.value }))}
            className={`${inputClass} tabular-nums`}
            data-autofocus
          />
        )}
      </Field>

      <Field
        label="Urgent 2k & Black Tax cap (₦)"
        error={errors.blackTaxCap}
        hint="Family support, Urgent 2k, Owambe and gifts. Part of the budget above."
      >
        {(a11y) => (
          <input
            {...a11y}
            inputMode="decimal"
            value={values.blackTaxCap}
            onChange={(e) => setValues((v) => ({ ...v, blackTaxCap: e.target.value }))}
            className={`${inputClass} tabular-nums`}
          />
        )}
      </Field>

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="rounded-full px-5 py-2.5 font-bold hover:bg-current/10">
          Cancel
        </button>
        <button type="submit" className="rounded-full bg-mint px-5 py-2.5 font-bold text-obsidian hover:brightness-110">
          Save budget
        </button>
      </div>
    </form>
  )
}
