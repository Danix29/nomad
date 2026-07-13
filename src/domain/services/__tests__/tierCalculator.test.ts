import { describe, expect, it } from 'vitest'
import { calculateTier, progressToNextTier } from '../tierCalculator'

describe('calculateTier', () => {
  it('asigna el tier según los umbrales de mérito', () => {
    expect(calculateTier(0)).toBe('iniciado')
    expect(calculateTier(49)).toBe('iniciado')
    expect(calculateTier(50)).toBe('explorador')
    expect(calculateTier(150)).toBe('guia_local')
    expect(calculateTier(399)).toBe('guia_local')
    expect(calculateTier(400)).toBe('guru_local')
    expect(calculateTier(9999)).toBe('guru_local')
  })
})

describe('progressToNextTier', () => {
  it('calcula el progreso relativo hacia el siguiente tier', () => {
    const progress = progressToNextTier(100)
    expect(progress.current).toBe('explorador')
    expect(progress.next).toBe('guia_local')
    expect(progress.progress).toBeCloseTo(0.5)
    expect(progress.pointsToNext).toBe(50)
  })

  it('en el tier máximo no hay siguiente nivel y el progreso es 1', () => {
    const progress = progressToNextTier(500)
    expect(progress.current).toBe('guru_local')
    expect(progress.next).toBeNull()
    expect(progress.progress).toBe(1)
    expect(progress.pointsToNext).toBeNull()
  })
})
