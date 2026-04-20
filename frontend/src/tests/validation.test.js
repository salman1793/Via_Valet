import { describe, it, expect } from 'vitest'
import {
  validateName,
  validatePhone,
  validateLocation,
  validateBookingForm,
} from '../lib/validation'

// ─────────────────────────────────────────────────────────────────────────────
// validateName
// ─────────────────────────────────────────────────────────────────────────────
describe('validateName', () => {
  // ── Happy path ──────────────────────────────────────────────────────────────
  it('accepts a simple first + last name', () => {
    const result = validateName('Salman Khan')
    expect(result.valid).toBe(true)
    expect(result.error).toBeNull()
  })

  it('accepts a hyphenated surname', () => {
    expect(validateName('Sarah-Jane Smith').valid).toBe(true)
  })

  it("accepts a name with an apostrophe (O'Brien)", () => {
    expect(validateName("O'Brien").valid).toBe(true)
  })

  it('accepts exactly 2 characters (minimum boundary)', () => {
    expect(validateName('Al').valid).toBe(true)
  })

  it('accepts exactly 50 characters (maximum boundary)', () => {
    const longName = 'A'.repeat(50)
    expect(validateName(longName).valid).toBe(true)
  })

  // ── Empty / missing ──────────────────────────────────────────────────────────
  it('rejects an empty string', () => {
    const result = validateName('')
    expect(result.valid).toBe(false)
    expect(result.error).toBe('Name is required')
  })

  it('rejects a whitespace-only string', () => {
    expect(validateName('   ').valid).toBe(false)
    expect(validateName('   ').error).toBe('Name is required')
  })

  it('rejects null', () => {
    expect(validateName(null).valid).toBe(false)
  })

  it('rejects undefined', () => {
    expect(validateName(undefined).valid).toBe(false)
  })

  // ── Too short / too long ─────────────────────────────────────────────────────
  it('rejects a single character (below minimum)', () => {
    const result = validateName('A')
    expect(result.valid).toBe(false)
    expect(result.error).toBe('Name must be at least 2 characters')
  })

  it('rejects a name with 51 characters (above maximum)', () => {
    const tooLong = 'A'.repeat(51)
    const result = validateName(tooLong)
    expect(result.valid).toBe(false)
    expect(result.error).toBe('Name must be under 50 characters')
  })

  // ── Invalid characters ───────────────────────────────────────────────────────
  it('rejects a name containing digits', () => {
    const result = validateName('Salman123')
    expect(result.valid).toBe(false)
    expect(result.error).toMatch(/letters/)
  })

  it('rejects a name containing special characters like @', () => {
    expect(validateName('Salman@Khan').valid).toBe(false)
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// validatePhone
// ─────────────────────────────────────────────────────────────────────────────
describe('validatePhone', () => {
  // ── Happy path ──────────────────────────────────────────────────────────────
  it('accepts a standard UK mobile number', () => {
    expect(validatePhone('+447911123456').valid).toBe(true)
  })

  it('accepts a number with spaces (UK landline style)', () => {
    expect(validatePhone('020 7946 0958').valid).toBe(true)
  })

  it('accepts a Pakistani mobile number with country code', () => {
    expect(validatePhone('+923001234567').valid).toBe(true)
  })

  it('accepts a number with dashes and brackets', () => {
    expect(validatePhone('(0300) 123-4567').valid).toBe(true)
  })

  it('accepts exactly 7 digits (minimum boundary)', () => {
    expect(validatePhone('1234567').valid).toBe(true)
  })

  it('accepts exactly 15 digits (maximum boundary)', () => {
    expect(validatePhone('1'.repeat(15)).valid).toBe(true)
  })

  // ── Empty / missing ──────────────────────────────────────────────────────────
  it('rejects an empty string', () => {
    const result = validatePhone('')
    expect(result.valid).toBe(false)
    expect(result.error).toBe('Phone number is required')
  })

  it('rejects null', () => {
    expect(validatePhone(null).valid).toBe(false)
  })

  it('rejects undefined', () => {
    expect(validatePhone(undefined).valid).toBe(false)
  })

  // ── Too short / too long ─────────────────────────────────────────────────────
  it('rejects a number with fewer than 7 digits', () => {
    const result = validatePhone('123456')
    expect(result.valid).toBe(false)
    expect(result.error).toMatch(/7/)
  })

  it('rejects a number with more than 15 digits', () => {
    expect(validatePhone('1'.repeat(16)).valid).toBe(false)
  })

  // ── Invalid formats ──────────────────────────────────────────────────────────
  it('rejects a string of letters', () => {
    expect(validatePhone('callmemaybe').valid).toBe(false)
  })

  it('rejects a number that contains letters mixed with digits', () => {
    expect(validatePhone('0300-ABC-1234').valid).toBe(false)
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// validateLocation
// ─────────────────────────────────────────────────────────────────────────────
describe('validateLocation', () => {
  // ── Happy path ──────────────────────────────────────────────────────────────
  it('accepts the default London marker position', () => {
    const result = validateLocation({ lat: 51.505, lng: -0.09 })
    expect(result.valid).toBe(true)
    expect(result.error).toBeNull()
  })

  it('accepts the equator / prime meridian (0, 0)', () => {
    expect(validateLocation({ lat: 0, lng: 0 }).valid).toBe(true)
  })

  it('accepts boundary coordinates (lat 90, lng 180)', () => {
    expect(validateLocation({ lat: 90, lng: 180 }).valid).toBe(true)
  })

  it('accepts boundary coordinates (lat -90, lng -180)', () => {
    expect(validateLocation({ lat: -90, lng: -180 }).valid).toBe(true)
  })

  // ── Missing / wrong type ─────────────────────────────────────────────────────
  it('rejects null', () => {
    const result = validateLocation(null)
    expect(result.valid).toBe(false)
    expect(result.error).toBe('Please select a location on the map')
  })

  it('rejects undefined', () => {
    expect(validateLocation(undefined).valid).toBe(false)
  })

  it('rejects an empty object (no lat/lng)', () => {
    const result = validateLocation({})
    expect(result.valid).toBe(false)
    expect(result.error).toBe('Invalid location coordinates')
  })

  it('rejects when lat is a string instead of number', () => {
    expect(validateLocation({ lat: '51.505', lng: -0.09 }).valid).toBe(false)
  })

  it('rejects when lng is a string instead of number', () => {
    expect(validateLocation({ lat: 51.505, lng: '-0.09' }).valid).toBe(false)
  })

  // ── Out of range ─────────────────────────────────────────────────────────────
  it('rejects latitude above 90', () => {
    const result = validateLocation({ lat: 91, lng: 0 })
    expect(result.valid).toBe(false)
    expect(result.error).toMatch(/Latitude/)
  })

  it('rejects latitude below -90', () => {
    expect(validateLocation({ lat: -91, lng: 0 }).valid).toBe(false)
  })

  it('rejects longitude above 180', () => {
    const result = validateLocation({ lat: 0, lng: 181 })
    expect(result.valid).toBe(false)
    expect(result.error).toMatch(/Longitude/)
  })

  it('rejects longitude below -180', () => {
    expect(validateLocation({ lat: 0, lng: -181 }).valid).toBe(false)
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// validateBookingForm (composite)
// ─────────────────────────────────────────────────────────────────────────────
describe('validateBookingForm', () => {
  const validPayload = {
    name: 'Salman Ahmed',
    phone: '+447700900123',
    location: { lat: 51.505, lng: -0.09 },
  }

  it('returns valid:true when all fields are correct', () => {
    const result = validateBookingForm(validPayload)
    expect(result.valid).toBe(true)
    expect(result.errors.name).toBeNull()
    expect(result.errors.phone).toBeNull()
    expect(result.errors.location).toBeNull()
  })

  it('returns valid:false when only name is missing', () => {
    const result = validateBookingForm({ ...validPayload, name: '' })
    expect(result.valid).toBe(false)
    expect(result.errors.name).toBeTruthy()
    expect(result.errors.phone).toBeNull()
    expect(result.errors.location).toBeNull()
  })

  it('returns valid:false when only phone is missing', () => {
    const result = validateBookingForm({ ...validPayload, phone: '' })
    expect(result.valid).toBe(false)
    expect(result.errors.phone).toBeTruthy()
    expect(result.errors.name).toBeNull()
  })

  it('returns valid:false when only location is missing', () => {
    const result = validateBookingForm({ ...validPayload, location: null })
    expect(result.valid).toBe(false)
    expect(result.errors.location).toBeTruthy()
    expect(result.errors.name).toBeNull()
  })

  it('returns all three errors when all fields are invalid', () => {
    const result = validateBookingForm({ name: '', phone: '', location: null })
    expect(result.valid).toBe(false)
    expect(result.errors.name).toBeTruthy()
    expect(result.errors.phone).toBeTruthy()
    expect(result.errors.location).toBeTruthy()
  })

  it('does not block submission when every field passes independently', () => {
    // Each field validated in isolation must also pass as a group
    expect(validateName(validPayload.name).valid).toBe(true)
    expect(validatePhone(validPayload.phone).valid).toBe(true)
    expect(validateLocation(validPayload.location).valid).toBe(true)
    expect(validateBookingForm(validPayload).valid).toBe(true)
  })
})
