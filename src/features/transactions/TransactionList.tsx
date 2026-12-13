import { Card } from '../../components/Card'
import { CATEGORIES, PAYMENT_SOURCES } from '../../domain/categories'
import { dayLabel, groupByDay } from '../../domain/dates'
import { formatNaira } from '../../domain/money'
import type { Transaction } from '../../domain/transaction'

interface TransactionListProps {
  transactions: readonly Transaction[]
  today: Date
  onEdit: (transaction: Transaction) => void
  onDelete: (transaction: Transaction) => void
}

export function TransactionList({ transactions, today, onEdit, onDelete }: TransactionListProps) {
  const days = groupByDay(transactions, (t) => t.occurredAt)

  return (
    <Card aria-labelledby="transactions-heading">
      <div className="flex items-baseline justify-between">
        <h2 id="transactions-heading" className="font-bold">
          Transactions
        </h2>
        <span className="text-xs opacity-50">{transactions.length} this month</span>
      </div>

      {transactions.length === 0 ? (
        <p className="py-10 text-center text-sm opacity-60">Nothing here. Wallet dey quiet. 🤫</p>
      ) : (
        <div className="mt-3 space-y-4">
          {days.map(({ day, items }) => (
            <section key={day} aria-label={dayLabel(day, today)}>
              <h3 className="mb-1 px-2 text-xs font-bold tracking-wide uppercase opacity-50">{dayLabel(day, today)}</h3>
              <ul className="divide-y divide-current/5">
                {items.map((tx) => (
                  <TransactionRow key={tx.id} tx={tx} onEdit={onEdit} onDelete={onDelete} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </Card>
  )
}

interface RowProps {
  tx: Transaction
  onEdit: (transaction: Transaction) => void
  onDelete: (transaction: Transaction) => void
}

function TransactionRow({ tx, onEdit, onDelete }: RowProps) {
  const meta = CATEGORIES[tx.categoryId]

  return (
    <li className="group flex items-center gap-1 rounded-xl hover:bg-current/[0.03]">
      {/* The whole row is a button that opens the editor: the natural tap target on a phone. */}
      <button
        type="button"
        onClick={() => onEdit(tx)}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-2.5 text-left"
      >
        {/* Only <span>s in here: a <button> may contain inline content only. */}
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-2xl text-lg"
          style={{ backgroundColor: `${meta.color}26` }}
        >
          {meta.emoji}
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{tx.title}</span>
          <span className="block truncate text-xs opacity-60">
            {meta.label} · {PAYMENT_SOURCES[tx.source]}
            {tx.note ? ` · ${tx.note}` : ''}
          </span>
        </span>

        <span className={`shrink-0 font-bold tabular-nums ${tx.isIncome ? 'text-mint' : ''}`}>
          <span className="sr-only">{tx.isIncome ? 'Income' : 'Expense'} </span>
          {tx.isIncome ? '+' : '−'}
          {formatNaira(tx.amountKobo)}
        </span>
      </button>

      {/* Desktop shortcuts, shown on hover or keyboard focus. On phones, tap the row and delete from the editor. */}
      <div className="hidden shrink-0 gap-1 pr-2 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 sm:flex">
        <IconButton label={`Edit "${tx.title}"`} onClick={() => onEdit(tx)}>
          ✏️
        </IconButton>
        <IconButton label={`Delete "${tx.title}"`} onClick={() => onDelete(tx)}>
          🗑️
        </IconButton>
      </div>
    </li>
  )
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid size-8 place-items-center rounded-full text-sm hover:bg-current/10"
    >
      <span aria-hidden="true">{children}</span>
    </button>
  )
}
