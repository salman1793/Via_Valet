// ─────────────────────────────────────────────────────────────────────────────
// Via Valet — Input Validation Utilities
//
// Each function returns { valid: boolean, error: string | null }
// so components can display inline error messages.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Validates a customer display name.
 * Rules:
 *   - Required (non-empty after trim)
 *   - 2–50 characters
 *   - Letters, spaces, hyphens, and apostrophes only
 */
export function validateName(name) {
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return { valid: false, error: 'Name is required' }
  }
  const trimmed = name.trim()
  if (trimmed.length < 2) {
    return { valid: false, error: 'Name must be at least 2 characters' }
  }
  if (trimmed.length > 50) {
    return { valid: false, error: 'Name must be under 50 characters' }
  }
  if (!/^[A-Za-z\s'\-]+$/.test(trimmed)) {
    return { valid: false, error: "Name can only contain letters, spaces, hyphens, and apostrophes" }
  }
  return { valid: true, error: null }
}

/**
 * Validates a UK/international phone number.
 * Rules:
 *   - Required
 *   - Allows optional leading +, digits, spaces, dashes, brackets
 *   - Cleaned digit count must be 7–15 (E.164 range)
 */
export function validatePhone(phone) {
  if (!phone || typeof phone !== 'string' || phone.trim().length === 0) {
    return { valid: false, error: 'Phone number is required' }
  }
  const cleaned = phone.replace(/[\s\-().+]/g, '')
  if (!/^\d{7,15}$/.test(cleaned)) {
    return { valid: false, error: 'Enter a valid phone number (7–15 digits)' }
  }
  return { valid: true, error: null }
}

/**
 * Validates a map-picked location object.
 * Rules:
 *   - Must be a non-null object with numeric lat and lng
 *   - lat: -90 to +90
 *   - lng: -180 to +180
 */
export function validateLocation(location) {
  if (!location || typeof location !== 'object') {
    return { valid: false, error: 'Please select a location on the map' }
  }
  const { lat, lng } = location
  if (typeof lat !== 'number' || typeof lng !== 'number') {
    return { valid: false, error: 'Invalid location coordinates' }
  }
  if (lat < -90 || lat > 90) {
    return { valid: false, error: 'Latitude must be between -90 and 90' }
  }
  if (lng < -180 || lng > 180) {
    return { valid: false, error: 'Longitude must be between -180 and 180' }
  }
  return { valid: true, error: null }
}

/**
 * Validates all booking form fields at once.
 * Returns { valid: boolean, errors: { name, phone, location } }
 */
export function validateBookingForm({ name, phone, location }) {
  const nameResult     = validateName(name)
  const phoneResult    = validatePhone(phone)
  const locationResult = validateLocation(location)

  const allValid = nameResult.valid && phoneResult.valid && locationResult.valid

  return {
    valid: allValid,
    errors: {
      name:     nameResult.error,
      phone:    phoneResult.error,
      location: locationResult.error,
    },
  }
}
