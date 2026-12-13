import { useState } from 'react'
import { Card } from '../../components/Card'
import { CATEGORIES, type CategoryId } from '../../domain/categories'
import { formatNaira, formatNairaCompact } from '../../domain/money'
import type { CategoryTotal } from '../../domain/summary'
import { buildSegments, CIRCUMFERENCE, GAP, RADIUS, SIZE, STROKE } from './donutGeometry'

const percent = (share: number) => `${Math.round(share * 100)}%`

/** Hand-built SVG donut: no chart library, about 100 lines. */
export function SpendingDonut({ byCategory }: { byCategory: readonly CategoryTotal[] }) {
  const [active, setActive] = useState<CategoryId | null>(null)
  const segments = buildSegments(byCategory)
  const total = byCategory.reduce((acc, t) => acc + t.kobo, 0)
  const activeSegment = segments.find((s) => s.categoryId === active)

  return (
    <Card aria-labelledby="donut-heading">
      <h2 id="donut-heading" className="font-bold">
        Where the money went
      </h2>

      {segments.length === 0 ? (
        <p className="py-10 text-center text-sm opacity-60">No spending this month. Wallet dey rest. 😌</p>
      ) : (
        <div className="mt-4 space-y-5">
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            role="img"
            aria-label={`Spending by category: ${segments
              .map((s) => `${CATEGORIES[s.categoryId].label} ${percent(s.share)}`)
              .join(', ')}`}
            className="mx-auto block w-full max-w-[220px]"
          >
            {/* Start at 12 o'clock instead of 3 o'clock. */}
            <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
              {segments.map((s) => {
                const gap = segments.length > 1 && s.length > GAP * 2 ? GAP : 0
                const dimmed = active !== null && active !== s.categoryId
                return (
                  <circle
                    key={s.categoryId}
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={RADIUS}
                    fill="none"
                    stroke={CATEGORIES[s.categoryId].color}
                    strokeWidth={active === s.categoryId ? STROKE + 6 : STROKE}
                    strokeDasharray={`${s.length - gap} ${CIRCUMFERENCE}`}
                    strokeDashoffset={-s.offset}
                    opacity={dimmed ? 0.3 : 1}
                    className="cursor-pointer transition-all duration-300"
                    onMouseEnter={() => setActive(s.categoryId)}
                    onMouseLeave={() => setActive(null)}
                  />
                )
              })}
            </g>
            <text x="50%" y="46%" textAnchor="middle" className="fill-current text-[11px] font-semibold opacity-60">
              {activeSegment ? CATEGORIES[activeSegment.categoryId].label.split(' / ')[0] : 'Spent'}
            </text>
            <text x="50%" y="58%" textAnchor="middle" className="fill-current text-[20px] font-extrabold">
              {formatNairaCompact(activeSegment ? activeSegment.kobo : total)}
            </text>
          </svg>

          {/* The legend doubles as the keyboard-accessible way to explore the chart. */}
          <ul className="space-y-1">
            {segments.map((s) => {
              const meta = CATEGORIES[s.categoryId]
              return (
                <li key={s.categoryId}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(s.categoryId)}
                    onMouseLeave={() => setActive(null)}
                    onFocus={() => setActive(s.categoryId)}
                    onBlur={() => setActive(null)}
                    className={`flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left text-sm transition ${
                      active === s.categoryId ? 'bg-current/10' : 'hover:bg-current/5'
                    }`}
                  >
                    <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: meta.color }} />
                    <span className="min-w-0 flex-1 truncate">
                      <span aria-hidden="true">{meta.emoji} </span>
                      {meta.label}
                    </span>
                    <span className="font-semibold tabular-nums">{formatNaira(s.kobo)}</span>
                    <span className="w-10 text-right text-xs tabular-nums opacity-60">{percent(s.share)}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </Card>
  )
}
