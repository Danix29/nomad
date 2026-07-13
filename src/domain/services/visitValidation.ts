import type { User } from '../entities/User'
import type { Visit } from '../entities/Visit'

export type VisitValidationResult = { ok: true } | { ok: false; reason: string }

export function canValidateVisit(
  visitor: User,
  recommendationId: string,
  existingVisits: Visit[],
): VisitValidationResult {
  if (visitor.role !== 'tourist') {
    return { ok: false, reason: 'Solo los turistas pueden validar visitas.' }
  }

  const alreadyValidated = existingVisits.some(
    (visit) => visit.touristId === visitor.id && visit.recommendationId === recommendationId,
  )
  if (alreadyValidated) {
    return { ok: false, reason: 'Ya has validado tu visita a esta recomendación.' }
  }

  return { ok: true }
}
