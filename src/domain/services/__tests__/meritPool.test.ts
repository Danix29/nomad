import { describe, expect, it } from 'vitest'
import {
  calculateOrganicScore,
  calculatePoolDistribution,
  rankOrganic,
} from '../meritPool'
import type { User } from '../../entities/User'
import type { Recommendation } from '../../entities/Recommendation'

function resident(id: string, meritPoints: number): User {
  return { id, name: id, role: 'resident', meritPoints, tier: 'iniciado', walletBalance: 0 }
}

function rec(id: string, placeId: string, validatedVisits: number, organicScore: number): Recommendation {
  return {
    id,
    placeId,
    authorId: 'author',
    text: 'texto de prueba suficientemente largo',
    createdAt: new Date('2026-06-01T10:00:00Z'),
    validatedVisits,
    organicScore,
  }
}

describe('calculatePoolDistribution', () => {
  it('reparte el pool proporcionalmente al mérito relativo', () => {
    const distribution = calculatePoolDistribution(
      [resident('a', 300), resident('b', 100), resident('c', 100)],
      1000,
    )

    expect(distribution.find((d) => d.residentId === 'a')?.amount).toBe(600)
    expect(distribution.find((d) => d.residentId === 'b')?.amount).toBe(200)
    expect(distribution.find((d) => d.residentId === 'c')?.amount).toBe(200)
    expect(distribution.find((d) => d.residentId === 'a')?.share).toBeCloseTo(0.6)
  })

  it('la suma de importes es exactamente el pool aunque el reparto no sea redondo', () => {
    const distribution = calculatePoolDistribution(
      [resident('a', 1), resident('b', 1), resident('c', 1)],
      100,
    )

    const totalCents = distribution.reduce((sum, d) => sum + Math.round(d.amount * 100), 0)
    expect(totalCents).toBe(10000)
    for (const d of distribution) {
      expect(d.amount).toBeGreaterThanOrEqual(33.33)
      expect(d.amount).toBeLessThanOrEqual(33.34)
    }
  })

  it('asigna cada céntimo sobrante al resto mayor, no al primero ni por posición', () => {
    // méritos [1,2,1], pool 0,05 € → céntimos exactos 1,25 / 2,5 / 1,25; sobra 1 céntimo y
    // el mayor resto (0,5 → 'b') se lo lleva. 'b' no es el primero, así que este caso mata
    // tanto el mutante "sort invertido" como el "todo el sobrante al primer residente".
    const distribution = calculatePoolDistribution(
      [resident('a', 1), resident('b', 2), resident('c', 1)],
      0.05,
    )

    expect(distribution.find((d) => d.residentId === 'a')?.amount).toBe(0.01)
    expect(distribution.find((d) => d.residentId === 'b')?.amount).toBe(0.03)
    expect(distribution.find((d) => d.residentId === 'c')?.amount).toBe(0.01)
  })

  it('con mérito total cero nadie cobra y no aparecen NaN', () => {
    const distribution = calculatePoolDistribution([resident('a', 0), resident('b', 0)], 500)

    expect(distribution).toHaveLength(2)
    for (const d of distribution) {
      expect(d.amount).toBe(0)
      expect(d.share).toBe(0)
      expect(Number.isNaN(d.amount)).toBe(false)
    }
  })

  it('excluye del reparto a los usuarios que no son residentes', () => {
    const tourist: User = {
      id: 'turista',
      name: 'turista',
      role: 'tourist',
      meritPoints: 999,
      tier: 'iniciado',
      walletBalance: 0,
    }
    const distribution = calculatePoolDistribution([tourist, resident('a', 100)], 300)

    expect(distribution).toHaveLength(1)
    expect(distribution[0].residentId).toBe('a')
    expect(distribution[0].amount).toBe(300)
  })
})

describe('calculateOrganicScore — neutralidad publicitaria', () => {
  it('crece con las visitas validadas y con el mérito del autor', () => {
    expect(calculateOrganicScore(10, 100)).toBeGreaterThan(calculateOrganicScore(5, 100))
    expect(calculateOrganicScore(10, 200)).toBeGreaterThan(calculateOrganicScore(10, 50))
  })

  it('el score responde solo a sus dos entradas: es determinista y sensible a cada una', () => {
    const base = calculateOrganicScore(12, 160)
    expect(calculateOrganicScore(12, 160)).toBe(base) // determinista
    // Si la función ignorara una entrada o dependiera de algo más (p. ej. un boost
    // publicitario), alguna de estas dos aserciones fallaría. La firma —dos números— hace
    // imposible por construcción que la publicidad entre aquí; la neutralidad en el flujo
    // REAL de creación se verifica en infrastructure/__tests__/MockRepository.test.ts.
    expect(calculateOrganicScore(13, 160)).toBeGreaterThan(base)
    expect(calculateOrganicScore(12, 320)).toBeGreaterThan(base)
  })

  it('el ranking orgánico ordena solo por score/visitas: pagar publicidad no sube posiciones', () => {
    const onAdvertisedPlace = rec('r-ad', 'p-ad', 5, calculateOrganicScore(5, 400))
    const onOrganicPlace = rec('r-org', 'p-org', 20, calculateOrganicScore(20, 40))

    const ranked = rankOrganic([onAdvertisedPlace, onOrganicPlace])

    expect(ranked[0].id).toBe('r-org')
    expect(ranked[1].id).toBe('r-ad')
  })
})
