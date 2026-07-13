import type { User } from '../entities/User'
import type { Recommendation } from '../entities/Recommendation'

export const MERIT_PER_VALIDATED_VISIT = 10
export const DEFAULT_POOL_TOTAL = 1000

export interface Distribution {
  residentId: string
  residentName: string
  meritPoints: number
  share: number
  amount: number
}

/**
 * Reparte el pool entre residentes según mérito relativo:
 * residentShare = (resident.meritPoints / totalMeritPoints) * poolTotal
 *
 * El redondeo usa el método del resto mayor (largest remainder) en céntimos:
 * primero cada residente recibe el suelo de su parte exacta y después los
 * céntimos sobrantes se asignan de uno en uno a los restos más grandes.
 * Así la suma de los importes es EXACTAMENTE poolTotal (ni se pierden ni se
 * inventan céntimos), cosa que el redondeo individual no garantiza.
 */
export function calculatePoolDistribution(residents: User[], poolTotal: number): Distribution[] {
  const eligible = residents.filter((user) => user.role === 'resident')
  const totalMerit = eligible.reduce((sum, r) => sum + Math.max(0, r.meritPoints), 0)

  if (totalMerit <= 0 || poolTotal <= 0) {
    return eligible.map((r) => ({
      residentId: r.id,
      residentName: r.name,
      meritPoints: r.meritPoints,
      share: 0,
      amount: 0,
    }))
  }

  const totalCents = Math.round(poolTotal * 100)
  const rows = eligible.map((r) => {
    const share = Math.max(0, r.meritPoints) / totalMerit
    const exactCents = share * totalCents
    const floorCents = Math.floor(exactCents)
    return { resident: r, share, cents: floorCents, remainder: exactCents - floorCents }
  })

  let leftover = totalCents - rows.reduce((sum, row) => sum + row.cents, 0)
  for (const row of [...rows].sort((a, b) => b.remainder - a.remainder)) {
    if (leftover <= 0) break
    row.cents += 1
    leftover -= 1
  }

  return rows.map(({ resident, share, cents }) => ({
    residentId: resident.id,
    residentName: resident.name,
    meritPoints: resident.meritPoints,
    share,
    amount: cents / 100,
  }))
}

/**
 * El score orgánico deriva EXCLUSIVAMENTE de visitas validadas (peso
 * dominante) más un bonus logarítmico de calidad por el mérito del autor.
 * No existe ningún parámetro publicitario: que el local pague publicidad
 * no puede alterar este valor por construcción.
 */
export function calculateOrganicScore(validatedVisits: number, authorMeritPoints: number): number {
  const visits = Math.max(0, validatedVisits)
  const quality = Math.log2(1 + Math.max(0, authorMeritPoints))
  return Math.round(visits * 10 + quality * 2)
}

/** Ordena el feed orgánico. Solo conoce la recomendación: la publicidad del lugar no entra. */
export function rankOrganic(recommendations: Recommendation[]): Recommendation[] {
  return [...recommendations].sort(
    (a, b) =>
      b.organicScore - a.organicScore ||
      b.validatedVisits - a.validatedVisits ||
      b.createdAt.getTime() - a.createdAt.getTime(),
  )
}
