import { useEffect, useId, useState } from 'react'

interface ProgressBarProps {
  label: string
  /** 0–1 is normal; anything above 1 shows as a full bar. */
  value: number
  color: string
  /** Text on the right, e.g. "42%" or "₦12K / ₦60K". */
  trailing: string
  /** Optional thin marker (0–1), e.g. "how far through the month we are". */
  marker?: number
  markerLabel?: string
}

const clamp01 = (n: number) => Math.min(Math.max(n, 0), 1)

/** The "Sapa Meter": an animated, accessible progress bar. */
export function ProgressBar({ label, value, color, trailing, marker, markerLabel }: ProgressBarProps) {
  const labelId = useId()

  // Start at 0 and move to the real value on the next frame, so the width
  // transition plays on first render too (CSS only animates *changes*).
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(value))
    return () => cancelAnimationFrame(frame)
  }, [value])

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-xs font-semibold">
        <span id={labelId} className="truncate">
          {label}
        </span>
        <span className="shrink-0 tabular-nums">{trailing}</span>
      </div>
      <div
        role="progressbar"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value * 100)}
        aria-valuetext={trailing}
        className="relative mt-1.5 h-2.5 rounded-full bg-current/10"
      >
        <div
          className="h-full rounded-full transition-[width] duration-900 ease-out motion-reduce:transition-none"
          style={{
            width: `${clamp01(shown) * 100}%`,
            backgroundImage: `linear-gradient(90deg, ${color}99, ${color})`,
          }}
        />
        {marker !== undefined && (
          <div
            aria-hidden="true"
            title={markerLabel}
            className="absolute -top-1 h-[18px] w-0.5 rounded bg-current/50"
            style={{ left: `calc(${clamp01(marker) * 100}% - 1px)` }}
          />
        )}
      </div>
    </div>
  )
}
