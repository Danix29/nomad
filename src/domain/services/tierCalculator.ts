import type { MeritTier } from '../entities/User'

export const TIER_ORDER: readonly MeritTier[] = ['iniciado', 'explorador', 'guia_local', 'guru_local']

export const TIER_THRESHOLDS: Record<MeritTier, number> = {
  iniciado: 0,
  explorador: 50,
  guia_local: 150,
  guru_local: 400,
}

export const TIER_LABELS: Record<MeritTier, string> = {
  iniciado: 'Iniciado',
  explorador: 'Explorador',
  guia_local: 'Guía Local',
  guru_local: 'Gurú Local',
}

export function calculateTier(meritPoints: number): MeritTier {
  let tier: MeritTier = 'iniciado'
  for (const candidate of TIER_ORDER) {
    if (meritPoints >= TIER_THRESHOLDS[candidate]) tier = candidate
  }
  return tier
}

export interface TierProgress {
  current: MeritTier
  next: MeritTier | null
  progress: number
  pointsToNext: number | null
}

export function progressToNextTier(meritPoints: number): TierProgress {
  const current = calculateTier(meritPoints)
  const index = TIER_ORDER.indexOf(current)
  const next = index < TIER_ORDER.length - 1 ? TIER_ORDER[index + 1] : null

  if (!next) {
    return { current, next: null, progress: 1, pointsToNext: null }
  }

  const base = TIER_THRESHOLDS[current]
  const target = TIER_THRESHOLDS[next]
  const progress = Math.min(1, Math.max(0, (meritPoints - base) / (target - base)))
  return { current, next, progress, pointsToNext: Math.max(0, target - meritPoints) }
}
