import { describe, expect, it } from 'vitest'
import {
  addMonths,
  dayLabel,
  daysInMonth,
  fromDateInputValue,
  groupByDay,
  monthKey,
  monthRange,
  referenceDate,
  toDateInputValue,
} from './dates'

describe('month keys', () => {
  it('zero-pads the month', () => {
    expect(monthKey(new Date(2026, 0, 15))).toBe('2026-01')
    expect(monthKey(new Date(2026, 11, 1))).toBe('2026-12')
  })

  it('sort chronologically as plain strings', () => {
    expect(['2026-10', '2025-12', '2026-02'].sort()).toEqual(['2025-12', '2026-02', '2026-10'])
  })

  it('roll over year boundaries when adding months', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01')
    expect(addMonths('2026-01', -1)).toBe('2025-12')
  })

  it('give a half-open range covering the whole month', () => {
    const { start, end } = monthRange('2026-02')
    expect(new Date(start)).toEqual(new Date(2026, 1, 1))
    expect(new Date(end)).toEqual(new Date(2026, 2, 1))
  })
})

describe('daysInMonth', () => {
  it('knows month lengths and leap years', () => {
    expect(daysInMonth(2026, 0)).toBe(31)
    expect(daysInMonth(2026, 1)).toBe(28)
    expect(daysInMonth(2028, 1)).toBe(29)
    expect(daysInMonth(2026, 3)).toBe(30)
  })
})

describe('referenceDate', () => {
  const today = new Date(2026, 11, 13, 10)

  it('uses today for the current month', () => {
    expect(referenceDate('2026-12', today)).toBe(today)
  })

  it('uses the last day for a past month', () => {
    expect(referenceDate('2026-11', today)).toEqual(new Date(2026, 10, 30))
  })

  it('uses the first day for a future month', () => {
    expect(referenceDate('2027-01', today)).toEqual(new Date(2027, 0, 1))
  })
})

describe('date inputs', () => {
  it('round-trips a date at local noon', () => {
    const ms = fromDateInputValue('2026-12-13')
    expect(ms).not.toBeNull()
    expect(new Date(ms!).getHours()).toBe(12)
    expect(toDateInputValue(ms!)).toBe('2026-12-13')
  })

  it('rejects impossible dates instead of rolling them over', () => {
    expect(fromDateInputValue('2026-02-31')).toBeNull()
    expect(fromDateInputValue('2026-13-01')).toBeNull()
    expect(fromDateInputValue('')).toBeNull()
  })
})

describe('dayLabel', () => {
  const today = new Date(2026, 11, 13, 9)

  it('says Today and Yesterday', () => {
    expect(dayLabel(new Date(2026, 11, 13, 23).getTime(), today)).toBe('Today')
    expect(dayLabel(new Date(2026, 11, 12, 1).getTime(), today)).toBe('Yesterday')
  })

  it('falls back to a short date', () => {
    expect(dayLabel(new Date(2026, 11, 8).getTime(), today)).toMatch(/8 Dec/)
  })
})

describe('groupByDay', () => {
  it('groups consecutive items from the same day', () => {
    const times = [new Date(2026, 11, 13, 18), new Date(2026, 11, 13, 8), new Date(2026, 11, 12, 20)].map((d) =>
      d.getTime(),
    )
    const groups = groupByDay(times, (t) => t)
    expect(groups.map((g) => g.items.length)).toEqual([2, 1])
  })
})
