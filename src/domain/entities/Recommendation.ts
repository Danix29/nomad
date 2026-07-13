export interface Recommendation {
  id: string
  placeId: string
  authorId: string
  text: string
  createdAt: Date
  validatedVisits: number
  organicScore: number
}
