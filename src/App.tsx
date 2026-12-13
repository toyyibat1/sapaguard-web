import { useCallback, useMemo, useState } from 'react'
import { Dialog } from './components/Dialog'
import { Toast, type ToastMessage } from './components/Toast'
import {
  addTransaction,
  deleteTransaction,
  eraseAllData,
  resetDemoData,
  restoreTransaction,
  setBudget,
  updateTransaction,
} from './data/repository'
import { monthKey, referenceDate, type MonthKey } from './domain/dates'
import { assessSapaRisk } from './domain/sapaShield'
import { summarizeMonth } from './domain/summary'
import type { NewTransaction, Transaction } from './domain/transaction'
import { BudgetForm } from './features/budget/BudgetForm'
import { BalanceCard } from './features/dashboard/BalanceCard'
import { MonthSwitcher } from './features/dashboard/MonthSwitcher'
import { SapaShield } from './features/dashboard/SapaShield'
import { SpendingDonut } from './features/dashboard/SpendingDonut'
import { TransactionForm } from './features/transactions/TransactionForm'
import { TransactionList } from './features/transactions/TransactionList'
import { useMonthBudget, useMonthTransactions } from './hooks/useMonthData'
import { useTheme } from './hooks/useTheme'

/** Which dialog is open: none, the add/edit form, or the budget form. */
type OpenDialog = { kind: 'none' } | { kind: 'transaction'; existing?: Transaction } | { kind: 'budget' }

interface AppProps {
  /** Injectable "today" so tests are deterministic. */
  today?: Date
}

export default function App({ today: todayProp }: AppProps) {
  const [today] = useState(() => todayProp ?? new Date())
  const currentMonth = monthKey(today)
  const [month, setMonth] = useState<MonthKey>(currentMonth)
  const [dialog, setDialog] = useState<OpenDialog>({ kind: 'none' })
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const { theme, toggleTheme } = useTheme()

  // Live data: these re-run automatically whenever the database changes.
  const transactions = useMonthTransactions(month)
  const budget = useMonthBudget(month)

  // Derived data: pure functions, memoised so they only recompute when inputs change.
  const summary = useMemo(() => (transactions ? summarizeMonth(transactions) : undefined), [transactions])
  const shield = useMemo(() => {
    if (!summary || !budget) return undefined
    return assessSapaRisk({
      budgetKobo: budget.totalKobo,
      spentKobo: summary.budgetSpentKobo,
      blackTaxSpentKobo: summary.blackTaxSpentKobo,
      blackTaxCapKobo: budget.blackTaxCapKobo,
      now: referenceDate(month, today),
    })
  }, [summary, budget, month, today])

  const closeDialog = useCallback(() => setDialog({ kind: 'none' }), [])
  const dismissToast = useCallback(() => setToast(null), [])
  const showToast = useCallback((text: string, action?: ToastMessage['action']) => {
    setToast({ id: Date.now(), text, action })
  }, [])

  async function saveTransaction(value: NewTransaction, existing?: Transaction) {
    if (existing) await updateTransaction(existing.id, value)
    else await addTransaction(value)
    closeDialog()
    showToast(existing ? 'Changes saved' : `Logged "${value.title}"`)
  }

  async function removeTransaction(tx: Transaction) {
    const deleted = await deleteTransaction(tx.id)
    if (!deleted) return
    showToast(`Deleted "${tx.title}"`, { label: 'Undo', run: () => void restoreTransaction(deleted) })
  }

  async function saveBudget(totalKobo: number, blackTaxCapKobo: number) {
    await setBudget(month, totalKobo, blackTaxCapKobo)
    closeDialog()
    showToast('Budget saved')
  }

  async function handleReset() {
    if (!confirm('Replace everything with fresh demo data?')) return
    await resetDemoData(today)
    setMonth(currentMonth)
    showToast('Demo data restored')
  }

  async function handleErase() {
    if (!confirm('Delete all your transactions and budgets from this browser? This cannot be undone.')) return
    await eraseAllData()
    showToast('All data erased')
  }

  const loading = !transactions || !summary || !budget || !shield

  return (
    <div className="mx-auto max-w-5xl px-4 pt-6 pb-24 sm:px-6">
      <header className="flex flex-wrap items-center gap-3">
        <div className="mr-auto">
          <h1 className="text-2xl font-extrabold tracking-tight">
            <span aria-hidden="true">🛡️ </span>SapaGuard
          </h1>
          <p className="text-sm opacity-60">Track your money before Sapa tracks you.</p>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="grid size-10 place-items-center rounded-full ring-1 ring-current/15 hover:bg-current/10"
        >
          <span aria-hidden="true">{theme === 'dark' ? '☀️' : '🌙'}</span>
        </button>
        <button
          type="button"
          onClick={() => setDialog({ kind: 'transaction' })}
          className="rounded-full bg-mint px-5 py-2.5 font-bold text-obsidian shadow-lg shadow-mint/20 hover:brightness-110"
        >
          + Add transaction
        </button>
      </header>

      <div className="mt-6 flex justify-center sm:justify-start">
        <MonthSwitcher month={month} currentMonth={currentMonth} onChange={setMonth} />
      </div>

      {loading ? (
        <p className="py-24 text-center opacity-60" role="status">
          Loading your wallet…
        </p>
      ) : (
        <main className="mt-4 grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
          <div className="space-y-4">
            <BalanceCard summary={summary} />
            <SapaShield
              shield={shield}
              budget={budget}
              blackTaxSpentKobo={summary.blackTaxSpentKobo}
              isCurrentMonth={month === currentMonth}
              onEditBudget={() => setDialog({ kind: 'budget' })}
            />
          </div>
          <SpendingDonut byCategory={summary.byCategory} />
          <div className="lg:col-span-2">
            <TransactionList
              transactions={transactions}
              today={today}
              onEdit={(tx) => setDialog({ kind: 'transaction', existing: tx })}
              onDelete={(tx) => void removeTransaction(tx)}
            />
          </div>
        </main>
      )}

      <footer className="mt-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center text-xs opacity-60">
        <p>🔒 Your data never leaves this browser. No accounts, no servers, no analytics.</p>
        <button type="button" onClick={() => void handleReset()} className="underline hover:opacity-100">
          Reset demo data
        </button>
        <button type="button" onClick={() => void handleErase()} className="underline hover:text-coral">
          Erase everything
        </button>
      </footer>

      <Dialog
        open={dialog.kind === 'transaction'}
        title={dialog.kind === 'transaction' && dialog.existing ? 'Edit transaction' : 'Log a transaction'}
        onClose={closeDialog}
      >
        {dialog.kind === 'transaction' && (
          <TransactionForm
            existing={dialog.existing}
            today={today}
            onSubmit={(value) => saveTransaction(value, dialog.existing)}
            onCancel={closeDialog}
            onDelete={() => {
              if (!dialog.existing) return
              closeDialog()
              void removeTransaction(dialog.existing)
            }}
          />
        )}
      </Dialog>

      <Dialog open={dialog.kind === 'budget'} title="Set your budget" onClose={closeDialog}>
        {dialog.kind === 'budget' && budget && (
          <BudgetForm budget={budget} onSubmit={saveBudget} onCancel={closeDialog} />
        )}
      </Dialog>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  )
}
