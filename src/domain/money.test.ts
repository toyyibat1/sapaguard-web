import { describe, expect, it } from 'vitest'
import { formatNaira, formatNairaCompact, koboToInputValue, nairaToKobo, parseNairaInput } from './money'

describe('formatNaira', () => {
  it('formats kobo as naira with two decimals and thousands separators', () => {
    expect(formatNaira(1_550_000)).toBe('₦15,500.00')
    expect(formatNaira(29)).toBe('₦0.29')
    expect(formatNaira(0)).toBe('₦0.00')
  })

  it('puts the minus sign before the naira symbol', () => {
    expect(formatNaira(-250_050)).toBe('-₦2,500.50')
  })
})

describe('formatNairaCompact', () => {
  it('shortens large amounts', () => {
    expect(formatNairaCompact(nairaToKobo(15_500))).toBe('₦15.5K')
    expect(formatNairaCompact(nairaToKobo(2_000_000))).toBe('₦2M')
    expect(formatNairaCompact(nairaToKobo(950))).toBe('₦950')
  })
})

describe('parseNairaInput', () => {
  it.each([
    ['15500', 1_550_000],
    ['15,500.50', 1_550_050],
    ['₦ 2,000', 200_000],
    ['0.29', 29], // 0.29 * 100 in floating point is 28.999999999999996
    ['40.5', 4_050],
    ['7.', 700],
    ['0', 0],
  ])('parses %j as %i kobo', (input, expected) => {
    expect(parseNairaInput(input)).toBe(expected)
  })

  it.each(['', 'abc', '-50', '1.234', '1e5', '12.3.4', '₦'])('rejects %j', (input) => {
    expect(parseNairaInput(input)).toBeNull()
  })

  it('rejects amounts too large to represent exactly', () => {
    expect(parseNairaInput('99999999999999999999')).toBeNull()
  })
})

describe('koboToInputValue', () => {
  it('round-trips with parseNairaInput', () => {
    for (const kobo of [0, 5, 29, 100, 1_550_050, 32_000_000]) {
      expect(parseNairaInput(koboToInputValue(kobo))).toBe(kobo)
    }
  })

  it('drops .00 for whole naira', () => {
    expect(koboToInputValue(1_550_000)).toBe('15500')
    expect(koboToInputValue(1_550_005)).toBe('15500.05')
  })
})
