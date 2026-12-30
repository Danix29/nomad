import type {
  IDataRepository,
  NewRecommendationInput,
  NewVisitInput,
} from '../domain/repositories/IDataRepository'
import type { User } from '../domain/entities/User'
import type { Place } from '../domain/entities/Place'
import type { Recommendation } from '../domain/entities/Recommendation'
import type { Visit } from '../domain/entities/Visit'
import type { RewardEntry } from '../domain/entities/Reward'
import { calculateOrganicScore } from '../domain/services/meritPool'
import { createSeedData, type SeedData } from './seed'
import { loadSnapshot, saveSnapshot } from './snapshot'
import type { KeyValueStorage } from '../shared/storage'

const SIMULATED_LATENCY_MS = 120

export class MockRepository implements IDataRepository {
  private users: User[]
  private places: Place[]
  private recommendations: Recommendation[]
  private visits: Visit[]
  private rewards: RewardEntry[]

  constructor(
    seed: SeedData = createSeedData(),
    private readonly storage: KeyValueStorage | null = null,
  ) {
    const saved = loadSnapshot(storage)
    this.users = saved?.users ?? seed.users
    this.places = seed.places
    this.recommendations = saved?.recommendations ?? seed.recommendations
    this.visits = saved?.visits ?? seed.visits
    this.rewards = seed.rewards
  }

  private persist(): void {
    const { users, recommendations, visits } = this
    saveSnapshot(this.storage, { users, recommendations, visits })
  }

  private async delay(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, SIMULATED_LATENCY_MS))
  }

  async getUsers(): Promise<User[]> {
    await this.delay()
    return structuredClone(this.users)
  }

  async getPlaces(): Promise<Place[]> {
    await this.delay()
    return structuredClone(this.places)
  }

  async getRecommendations(): Promise<Recommendation[]> {
    await this.delay()
    return structuredClone(this.recommendations)
  }

  async getVisits(): Promise<Visit[]> {
    await this.delay()
    return structuredClone(this.visits)
  }

  async getRewardHistory(residentId: string): Promise<RewardEntry[]> {
    await this.delay()
    return structuredClone(this.rewards.filter((rw) => rw.residentId === residentId))
  }

  async addRecommendation(input: NewRecommendationInput): Promise<Recommendation> {
    await this.delay()
    const author = this.users.find((u) => u.id === input.authorId)
    if (!author) throw new Error(`Autor desconocido: ${input.authorId}`)
    if (!this.places.some((p) => p.id === input.placeId)) {
      throw new Error(`Lugar desconocido: ${input.placeId}`)
    }

    const recommendation: Recommendation = {
      id: crypto.randomUUID(),
      placeId: input.placeId,
      authorId: input.authorId,
      text: input.text,
      createdAt: new Date(),
      validatedVisits: 0,
      organicScore: calculateOrganicScore(0, author.meritPoints),
    }
    this.recommendations.push(recommendation)
    this.persist()
    return structuredClone(recommendation)
  }

  async addVisit(input: NewVisitInput): Promise<Visit> {
    await this.delay()
    const visit: Visit = {
      id: crypto.randomUUID(),
      touristId: input.touristId,
      recommendationId: input.recommendationId,
      validatedAt: new Date(),
      method: input.method,
    }
    this.visits.push(visit)
    this.persist()
    return structuredClone(visit)
  }

  async updateRecommendation(recommendation: Recommendation): Promise<void> {
    await this.delay()
    this.recommendations = this.recommendations.map((r) =>
      r.id === recommendation.id ? structuredClone(recommendation) : r,
    )
    this.persist()
  }

  async updateUser(user: User): Promise<void> {
    await this.delay()
    this.users = this.users.map((u) => (u.id === user.id ? structuredClone(user) : u))
    this.persist()
  }
}
