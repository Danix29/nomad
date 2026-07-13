import { describe, expect, it } from 'vitest'
import { canValidateVisit } from '../visitValidation'
import type { User } from '../../entities/User'
import type { Visit } from '../../entities/Visit'

const tourist: User = {
  id: 'u-emma',
  name: 'Emma',
  role: 'tourist',
  meritPoints: 0,
  tier: 'iniciado',
  walletBalance: 0,
}

const residentUser: User = { ...tourist, id: 'u-lucia', name: 'Lucía', role: 'resident' }

const previousVisit: Visit = {
  id: 'v1',
  touristId: 'u-emma',
  recommendationId: 'r1',
  validatedAt: new Date('2026-06-10T12:00:00Z'),
  method: 'checkin',
}

describe('canValidateVisit', () => {
  it('solo los turistas pueden validar visitas', () => {
    const result = canValidateVisit(residentUser, 'r1', [])
    expect(result.ok).toBe(false)
  })

  it('rechaza validar dos veces la misma recomendación', () => {
    const result = canValidateVisit(tourist, 'r1', [previousVisit])
    expect(result.ok).toBe(false)
  })

  it('acepta la primera validación de un turista', () => {
    const result = canValidateVisit(tourist, 'r2', [previousVisit])
    expect(result.ok).toBe(true)
  })
})
