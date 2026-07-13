import type { User } from '../entities/User'
import type { Place } from '../entities/Place'
import type { Recommendation } from '../entities/Recommendation'
import type { Visit, VisitMethod } from '../entities/Visit'
import type { RewardEntry } from '../entities/Reward'

export interface NewRecommendationInput {
  placeId: string
  authorId: string
  text: string
}

export interface NewVisitInput {
  touristId: string
  recommendationId: string
  method: VisitMethod
}

export interface IDataRepository {
  getUsers(): Promise<User[]>
  getPlaces(): Promise<Place[]>
  getRecommendations(): Promise<Recommendation[]>
  getVisits(): Promise<Visit[]>
  getRewardHistory(residentId: string): Promise<RewardEntry[]>
  addRecommendation(input: NewRecommendationInput): Promise<Recommendation>
  addVisit(input: NewVisitInput): Promise<Visit>
  updateRecommendation(recommendation: Recommendation): Promise<void>
  updateUser(user: User): Promise<void>
}
