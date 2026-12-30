export type Bounds = [[number, number], [number, number]]

export const MADRID_BOUNDS: Bounds = [[40.38, -3.74], [40.43, -3.69]]

/** Diámetro del pin en px (mínimo 28 para que se pueda tocar). */
export function pinSize(visits: number, maxVisits: number): number {
  return 28 + Math.round((visits / Math.max(maxVisits, 1)) * 20)
}

export function boundsOf(points: { lat: number; lng: number }[]): Bounds {
  if (points.length === 0) return MADRID_BOUNDS
  const lats = points.map((p) => p.lat)
  const lngs = points.map((p) => p.lng)
  return [
    [Math.min(...lats), Math.min(...lngs)],
    [Math.max(...lats), Math.max(...lngs)],
  ]
}
