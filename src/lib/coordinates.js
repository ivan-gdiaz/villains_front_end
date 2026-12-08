export function hasCoordinates(lair) {
  return (
    Number.isFinite(lair.latitude) &&
    Math.abs(lair.latitude) <= 90 &&
    Number.isFinite(lair.longitude) &&
    Math.abs(lair.longitude) <= 180
  )
}

export function formatCoordinates(lair) {
  return `${lair.latitude.toFixed(4)}°, ${lair.longitude.toFixed(4)}°`
}
