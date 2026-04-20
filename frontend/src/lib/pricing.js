export const SERVICES = [
  { id: 1, name: 'Quick Wash', base_price: 15,  desc: 'Basic exterior wash'   },
  { id: 2, name: 'Silver',     base_price: 30,  desc: 'Full exterior detail'  },
  { id: 3, name: 'Gold',       base_price: 60,  desc: 'Interior & exterior'   },
  { id: 4, name: 'Platinum',   base_price: 150, desc: 'Full luxury treatment' },
]

export const MULTIPLIERS = { 1: 1.0, 2: 1.5, 3: 2.5 }

export const LUXURY_LABEL = { 1: 'Standard', 2: 'Premium', 3: 'Ultra-Luxury' }

/**
 * Returns the price multiplier for the given luxury level.
 * Falls back to 1.0 for unknown levels.
 */
export function getMultiplier(luxuryLevel) {
  return MULTIPLIERS[luxuryLevel] ?? 1.0
}

/**
 * Calculates the final price for a service given a car's luxury level.
 */
export function calculatePrice(basePrice, luxuryLevel) {
  return parseFloat((basePrice * getMultiplier(luxuryLevel)).toFixed(2))
}
