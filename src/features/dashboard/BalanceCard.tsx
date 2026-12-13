import { Card } from '../../components/Card'
import { formatNaira } from '../../domain/money'
import type { MonthSummary } from '../../domain/summary'

export function BalanceCard({ summary }: { summary: MonthSummary }) {
  const { balanceKobo, incomeKobo, outflowKobo, savedKobo } = summary

  return (
    <Card tint="#10B981" aria-labelledby="balance-heading">
      <h2 id="balance-heading" className="text-sm font-semibold opacity-70">
        Balance this month
      </h2>
      <p
        className={`mt-1 text-4xl font-extrabold tracking-tight tabular-nums ${balanceKobo < 0 ? 'text-coral' : ''}`}
        data-testid="balance"
      >
        {formatNaira(balanceKobo)}
      </p>

      <dl className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
        <Stat label="Money in" value={incomeKobo} className="text-mint" />
        <Stat label="Money out" value={outflowKobo} className="text-coral" />
        <Stat label="Saved (Japa)" value={savedKobo} />
      </dl>
    </Card>
  )
}

function Stat({ label, value, className = '' }: { label: string; value: number; className?: string }) {
  return (
    // min-w-0: grid items refuse to shrink below their content by default,
    // which would push the whole page wider than a phone screen.
    <div className="min-w-0 rounded-2xl bg-current/[0.04] p-2.5 sm:p-3">
      <dt className="text-xs font-semibold opacity-60">{label}</dt>
      <dd className={`mt-0.5 truncate text-xs font-bold tabular-nums sm:text-sm ${className}`}>{formatNaira(value)}</dd>
    </div>
  )
}
