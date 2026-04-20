/**
 * Picks a random car object from the provided array.
 * Returns null when the list is empty or undefined.
 */
export function getRandomCar(cars) {
  if (!cars || cars.length === 0) return null
  return cars[Math.floor(Math.random() * cars.length)]
}
