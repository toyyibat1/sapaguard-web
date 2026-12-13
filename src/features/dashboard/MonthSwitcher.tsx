import { addMonths, formatMonth, type MonthKey } from '../../domain/dates'

interface MonthSwitcherProps {
  month: MonthKey
  currentMonth: MonthKey
  onChange: (month: MonthKey) => void
}

const arrowClass =
  'grid size-9 place-items-center rounded-full text-lg font-bold hover:bg-current/10 disabled:cursor-not-allowed disabled:opacity-30'

export function MonthSwitcher({ month, currentMonth, onChange }: MonthSwitcherProps) {
  const isCurrent = month === currentMonth

  return (
    <nav aria-label="Choose month" className="flex items-center gap-1">
      <button type="button" className={arrowClass} aria-label="Previous month" onClick={() => onChange(addMonths(month, -1))}>
        ‹
      </button>
      <p className="min-w-36 text-center font-bold" aria-live="polite">
        {formatMonth(month)}
      </p>
      <button
        type="button"
        className={arrowClass}
        aria-label="Next month"
        disabled={isCurrent}
        onClick={() => onChange(addMonths(month, 1))}
      >
        ›
      </button>
      {!isCurrent && (
        <button
          type="button"
          onClick={() => onChange(currentMonth)}
          className="ml-1 rounded-full px-3 py-1 text-xs font-bold text-mint ring-1 ring-mint/40 hover:bg-mint/10"
        >
          This month
        </button>
      )}
    </nav>
  )
}
