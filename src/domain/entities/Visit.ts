export type VisitMethod = 'checkin' | 'qr'

export interface Visit {
  id: string
  touristId: string
  recommendationId: string
  validatedAt: Date
  method: VisitMethod
}
