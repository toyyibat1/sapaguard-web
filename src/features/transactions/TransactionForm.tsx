import { useState, type FormEvent } from 'react'
import { Field, inputClass } from '../../components/Field'
import { CATEGORIES, EXPENSE_CATEGORY_IDS, PAYMENT_SOURCE_IDS, PAYMENT_SOURCES } from '../../domain/categories'
import type { NewTransaction, Transaction } from '../../domain/transaction'
import {
  NOTE_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  toFormValues,
  validateTransactionForm,
  type TransactionFormErrors,
  type TransactionFormValues,
  type TransactionKind,
} from './transactionValidation'

interface TransactionFormProps {
  /** Present when editing. */
  existing?: Transaction
  today: Date
  onSubmit: (value: NewTransaction) => Promise<void>
  onCancel: () => void
  /** Shown only when editing. */
  onDelete?: () => void
}

const KINDS: Array<{ value: TransactionKind; label: string }> = [
  { value: 'expense', label: 'Money out' },
  { value: 'income', label: 'Money in' },
]

export function TransactionForm({ existing, today, onSubmit, onCancel, onDelete }: TransactionFormProps) {
  const [values, setValues] = useState<TransactionFormValues>(() => toFormValues(existing, today))
  const [errors, setErrors] = useState<TransactionFormErrors>({})
  const [saving, setSaving] = useState(false)

  /** One generic setter for every field; the key is checked against the form type. */
  function set<K extends keyof TransactionFormValues>(key: K, value: TransactionFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }))
    // Clear a field's error as soon as the user edits it.
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const result = validateTransactionForm(values, existing)
    if (!result.ok) {
      setErrors(result.errors)
      // After React re-renders with the errors, move focus to the first broken
      // field so keyboard and screen-reader users land on it.
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    setSaving(true)
    try {
      await onSubmit(result.value)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      <fieldset>
        <legend className="sr-only">Type</legend>
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-current/5 p-1">
          {KINDS.map((kind) => (
            <label
              key={kind.value}
              className="cursor-pointer rounded-xl py-2 text-center text-sm font-bold transition has-checked:bg-mint has-checked:text-obsidian has-focus-visible:ring-2 has-focus-visible:ring-mint"
            >
              <input
                type="radio"
                name="kind"
                value={kind.value}
                checked={values.kind === kind.value}
                onChange={() => set('kind', kind.value)}
                className="sr-only"
              />
              {kind.label}
            </label>
          ))}
        </div>
      </fieldset>

      <Field label="Amount (₦)" error={errors.amount}>
        {(a11y) => (
          <div className="relative">
            <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-bold opacity-50">
              ₦
            </span>
            <input
              {...a11y}
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              value={values.amount}
              onChange={(e) => set('amount', e.target.value)}
              className={`${inputClass} pl-8 text-xl font-bold tabular-nums`}
              data-autofocus
            />
          </div>
        )}
      </Field>

      <Field label="What was it for?" error={errors.title}>
        {(a11y) => (
          <input
            {...a11y}
            maxLength={TITLE_MAX_LENGTH + 10}
            placeholder={values.kind === 'income' ? 'Salary - Lagos Startup' : 'Bolt to Yaba'}
            value={values.title}
            onChange={(e) => set('title', e.target.value)}
            className={inputClass}
          />
        )}
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        {values.kind === 'expense' && (
          <div className="sm:col-span-2">
            <Field label="Category" error={errors.categoryId}>
              {(a11y) => (
                <select {...a11y} value={values.categoryId} onChange={(e) => set('categoryId', e.target.value)} className={inputClass}>
                  {EXPENSE_CATEGORY_IDS.map((id) => (
                    <option key={id} value={id}>
                      {CATEGORIES[id].emoji} {CATEGORIES[id].label}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          </div>
        )}

        <Field label="Paid with" error={errors.source}>
          {(a11y) => (
            <select {...a11y} value={values.source} onChange={(e) => set('source', e.target.value)} className={inputClass}>
              {PAYMENT_SOURCE_IDS.map((id) => (
                <option key={id} value={id}>
                  {PAYMENT_SOURCES[id]}
                </option>
              ))}
            </select>
          )}
        </Field>

        <Field label="Date" error={errors.date}>
          {(a11y) => (
            <input {...a11y} type="date" value={values.date} onChange={(e) => set('date', e.target.value)} className={inputClass} />
          )}
        </Field>
      </div>

      <Field label="Note (optional)" error={errors.note}>
        {(a11y) => (
          <textarea
            {...a11y}
            rows={2}
            maxLength={NOTE_MAX_LENGTH + 20}
            value={values.note}
            onChange={(e) => set('note', e.target.value)}
            className={inputClass}
          />
        )}
      </Field>

      <div className="flex justify-end gap-2 pt-2">
        {existing && onDelete && (
          <button type="button" onClick={onDelete} className="mr-auto rounded-full px-4 py-2.5 font-bold text-coral hover:bg-coral/10">
            Delete
          </button>
        )}
        <button type="button" onClick={onCancel} className="rounded-full px-5 py-2.5 font-bold hover:bg-current/10">
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-mint px-5 py-2.5 font-bold text-obsidian hover:brightness-110 disabled:opacity-60"
        >
          {existing ? 'Save changes' : 'Add transaction'}
        </button>
      </div>
    </form>
  )
}
