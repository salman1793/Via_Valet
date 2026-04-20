import { describe, it, expect } from 'vitest'
import { getRandomCar } from '../lib/aiSimulation'

// ──────────────────────────────────────────────────────────────────
// AI Simulation — getRandomCar() Tests
// ──────────────────────────────────────────────────────────────────

const MOCK_CARS = [
  { id: 1, make: 'BMW',     model: 'M3',      year: 2021, luxury_level: 3, body_type: 'Saloon' },
  { id: 2, make: 'Toyota',  model: 'Corolla', year: 2020, luxury_level: 1, body_type: 'Saloon' },
  { id: 3, make: 'Porsche', model: 'Cayenne', year: 2022, luxury_level: 3, body_type: 'SUV'    },
  { id: 4, make: 'Ford',    model: 'Focus',   year: 2019, luxury_level: 1, body_type: 'Hatch'  },
]

describe('getRandomCar', () => {
  it('returns null for an empty array', () => {
    expect(getRandomCar([])).toBeNull()
  })

  it('returns null when called with undefined', () => {
    expect(getRandomCar(undefined)).toBeNull()
  })

  it('returns null when called with null', () => {
    expect(getRandomCar(null)).toBeNull()
  })

  it('always returns a valid car object from the list', () => {
    for (let i = 0; i < 50; i++) {
      const car = getRandomCar(MOCK_CARS)
      expect(car).not.toBeNull()
      expect(MOCK_CARS).toContainEqual(car)
    }
  })

  it('returned car has required fields: id, make, model, luxury_level', () => {
    const car = getRandomCar(MOCK_CARS)
    expect(car).toHaveProperty('id')
    expect(car).toHaveProperty('make')
    expect(car).toHaveProperty('model')
    expect(car).toHaveProperty('luxury_level')
  })

  it('returns the only item when list has exactly one car', () => {
    const single = [MOCK_CARS[0]]
    expect(getRandomCar(single)).toEqual(MOCK_CARS[0])
  })

  it('result is always within array bounds (never undefined)', () => {
    for (let i = 0; i < 100; i++) {
      const car = getRandomCar(MOCK_CARS)
      expect(car).toBeDefined()
    }
  })

  it('works correctly even when image data is absent (empty string passed as image)', () => {
    // The function is image-agnostic — it only cares about the cars array
    // Simulates the "empty image" edge case from the spec
    const carWithNoImage = { id: 5, make: 'Tesla', model: 'Model 3', luxury_level: 2, image: '' }
    const result = getRandomCar([carWithNoImage])
    expect(result).toEqual(carWithNoImage)
  })
})
