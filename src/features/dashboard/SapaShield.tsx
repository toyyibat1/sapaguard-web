import { Card } from '../../components/Card'
import { ProgressBar } from '../../components/ProgressBar'
import type { MonthBudget } from '../../data/repository'
import { formatNairaCompact } from '../../domain/money'
import {
  blackTaxMessage,
  RISK_LABELS,
  shieldHeadline,
  type CapLevel,
  type SapaRisk,
  type ShieldResult,
} from '../../domain/sapaShield'

const RISK_COLORS: Record<SapaRisk, string> = {
  low: '#10B981',
  medium: '#F59E0B',
  high: '#F43F5E',
}

const CAP_COLORS: Record<CapLevel, string> = {
  ok: '#A3E635',
  near: '#F59E0B',
  over: '#F43F5E',
}

const BUDGET_SOURCE_NOTES: Record<MonthBudget['source'], string | null> = {
  set: null,
  inherited: 'Carried over from your last budget.',
  default: 'Using the starter budget. Set your own.',
}

interface SapaShieldProps {
  shield: ShieldResult
  budget: MonthBudget
  blackTaxSpentKobo: number
  /** Past months are closed: show a verdict, not "days to go". */
  isCurrentMonth: boolean
  onEditBudget: () => void
}

export function SapaShield({ shield, budget, blackTaxSpentKobo, isCurrentMonth, onEditBudget }: SapaShieldProps) {
  const color = RISK_COLORS[shield.risk]
  const capMessage = blackTaxMessage(shield.blackTaxLevel)
  const sourceNote = BUDGET_SOURCE_NOTES[budget.source]

  let detail: string
  if (shield.remainingKobo < 0) detail = `You don pass budget by ${formatNairaCompact(-shield.remainingKobo)}`
  else if (!isCurrentMonth) detail = `Finished with ${formatNairaCompact(shield.remainingKobo)} to spare`
  else {
    detail = `${formatNairaCompact(shield.remainingKobo)} left · ${shield.daysLeft} ${shield.daysLeft === 1 ? 'day' : 'days'} to go · ~${formatNairaCompact(shield.perDayKobo)}/day`
  }

  return (
    <Card tint={color} aria-labelledby="shield-heading">
      <div className="flex flex-wrap items-center gap-2">
        <span aria-hidden="true">🛡️</span>
        <h2 id="shield-heading" className="font-bold">
          Sapa Shield
        </h2>
        <span
          className="rounded-full px-2.5 py-1 text-xs font-extrabold"
          style={{ color, backgroundColor: `${color}2E` }}
          data-testid="risk-level"
        >
          Sapa Risk Level: {RISK_LABELS[shield.risk]}
        </span>
        <button
          type="button"
          onClick={onEditBudget}
          className="ml-auto rounded-full px-3 py-1 text-xs font-bold ring-1 ring-current/20 hover:bg-current/10"
        >
          Edit budget
        </button>
      </div>

      <p className="mt-4 text-lg font-extrabold">{shieldHeadline(shield)}</p>
      <p className="mt-1 text-sm font-medium opacity-60">{detail}</p>

      <div className="mt-5 space-y-4">
        <ProgressBar
          label="Monthly budget"
          value={shield.usedRatio}
          color={color}
          trailing={`${Math.round(shield.usedRatio * 100)}% of ${formatNairaCompact(budget.totalKobo)}`}
          marker={shield.elapsedRatio}
          markerLabel={`${Math.round(shield.elapsedRatio * 100)}% of the month has passed`}
        />
        <ProgressBar
          label="Urgent 2k & Black Tax cap"
          value={shield.blackTaxRatio}
          color={CAP_COLORS[shield.blackTaxLevel]}
          trailing={`${formatNairaCompact(blackTaxSpentKobo)} / ${formatNairaCompact(budget.blackTaxCapKobo)}`}
        />
      </div>

      {capMessage && <p className="mt-3 text-xs font-semibold text-coral">{capMessage}</p>}
      {sourceNote && <p className="mt-3 text-xs opacity-50">{sourceNote}</p>}
    </Card>
  )
}
