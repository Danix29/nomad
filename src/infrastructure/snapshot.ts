import type { Recommendation } from '../domain/entities/Recommendation'
import type { User } from '../domain/entities/User'
import type { Visit } from '../domain/entities/Visit'
import { readJson, STORAGE_KEYS, writeJson, type KeyValueStorage } from '../shared/storage'

/** Parte mutable de la demo. Lugares e histórico de recompensas vienen siempre del seed. */
export interface Snapshot {
  users: User[]
  recommendations: Recommendation[]
  visits: Visit[]
}

export function loadSnapshot(storage: KeyValueStorage | null): Snapshot | null {
  const data = readJson(storage, STORAGE_KEYS.data) as Partial<Snapshot> | null
  if (!Array.isArray(data?.users) || !Array.isArray(data.recommendations) || !Array.isArray(data.visits)) {
    return null
  }
  const items = [...data.users, ...data.recommendations, ...data.visits]
  if (items.some((item) => typeof item !== 'object' || item === null)) return null
  return {
    users: data.users,
    recommendations: data.recommendations.map((r) => ({ ...r, createdAt: new Date(r.createdAt) })),
    visits: data.visits.map((v) => ({ ...v, validatedAt: new Date(v.validatedAt) })),
  }
}

export function saveSnapshot(storage: KeyValueStorage | null, snapshot: Snapshot): void {
  writeJson(storage, STORAGE_KEYS.data, snapshot)
}
