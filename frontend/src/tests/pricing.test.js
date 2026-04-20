import { describe, it, expect } from 'vitest'
import { getMultiplier, calculatePrice, MULTIPLIERS, SERVICES } from '../lib/pricing'

// ──────────────────────────────────────────────────────────────────
// Pricing Engine Tests
// ──────────────────────────────────────────────────────────────────

describe('getMultiplier', () => {
  it('returns 1.0 for Standard (level 1)', () => {
    expect(getMultiplier(1)).toBe(1.0)
  })

  it('returns 1.5 for Premium (level 2)', () => {
    expect(getMultiplier(2)).toBe(1.5)
  })

  it('returns 2.5 for Ultra-Luxury (level 3)', () => {
    expect(getMultiplier(3)).toBe(2.5)
  })

  it('falls back to 1.0 for an unknown level', () => {
    expect(getMultiplier(99)).toBe(1.0)
    expect(getMultiplier(undefined)).toBe(1.0)
  })
})

describe('Luxury multiplier hierarchy', () => {
  it('Ultra-Luxury multiplier is greater than Premium', () => {
    expect(MULTIPLIERS[3]).toBeGreaterThan(MULTIPLIERS[2])
  })

  it('Premium multiplier is greater than Standard', () => {
    expect(MULTIPLIERS[2]).toBeGreaterThan(MULTIPLIERS[1])
  })

  it('Ultra-Luxury multiplier is greater than Standard', () => {
    expect(MULTIPLIERS[3]).toBeGreaterThan(MULTIPLIERS[1])
  })
})

describe('calculatePrice', () => {
  it('Standard car pays base price unchanged', () => {
    expect(calculatePrice(60, 1)).toBe(60.0)
  })

  it('Premium car pays 1.5× base price', () => {
    expect(calculatePrice(60, 2)).toBe(90.0)
  })

  it('Ultra-Luxury car pays 2.5× base price', () => {
    expect(calculatePrice(60, 3)).toBe(150.0)
  })

  it('Ultra-Luxury always returns a higher price than Standard for the same service', () => {
    SERVICES.forEach(service => {
      const luxuryPrice  = calculatePrice(service.base_price, 3)
      const standardPrice = calculatePrice(service.base_price, 1)
      expect(luxuryPrice).toBeGreaterThan(standardPrice)
    })
  })

  it('result is rounded to 2 decimal places', () => {
    // 15 * 1.5 = 22.50 — no floating point drift
    expect(calculatePrice(15, 2)).toBe(22.50)
  })
})
