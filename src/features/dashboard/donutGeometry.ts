import type { CategoryTotal } from '../../domain/summary'

export const SIZE = 200
export const RADIUS = 78
export const STROKE = 26
export const CIRCUMFERENCE = 2 * Math.PI * RADIUS
/** Visual gap between segments, in SVG units along the ring. */
export const GAP = 3

export interface Segment extends CategoryTotal {
  share: number
  length: number
  offset: number
}

/**
 * Turn totals into ring segments. Each segment is the same circle drawn with
 * a dash exactly as long as its share of the circumference, then shifted
 * along the ring (dashoffset) to start where the previous one ended.
 */
export function buildSegments(totals: readonly CategoryTotal[]): Segment[] {
  const sum = totals.reduce((acc, t) => acc + t.kobo, 0)
  if (sum === 0) return []
  let offset = 0
  return totals.map((total) => {
    const share = total.kobo / sum
    const length = share * CIRCUMFERENCE
    const segment = { ...total, share, length, offset }
    offset += length
    return segment
  })
}
