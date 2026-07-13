import { describe, expect, it } from 'vitest'
import { sortRecommendations } from '../recommendationSort'
import type { Recommendation } from '../../entities/Recommendation'

function rec(
  id: string,
  validatedVisits: number,
  organicScore: number,
  createdAt: string,
): Recommendation {
  return {
    id,
    placeId: `place-${id}`,
    authorId: 'author',
    text: 'texto de prueba suficientemente largo',
    createdAt: new Date(createdAt),
    validatedVisits,
    organicScore,
  }
}

const sample = [
  rec('a', 5, 200, '2026-06-01T00:00:00Z'),
  rec('b', 30, 120, '2026-05-01T00:00:00Z'),
  rec('c', 10, 150, '2026-06-20T00:00:00Z'),
]

describe('sortRecommendations', () => {
  it("'score' ordena por organicScore descendente", () => {
    const ids = sortRecommendations(sample, 'score').map((r) => r.id)
    expect(ids).toEqual(['a', 'c', 'b'])
  })

  it("'visits' antepone las más visitadas aunque tengan menor score", () => {
    const ids = sortRecommendations(sample, 'visits').map((r) => r.id)
    expect(ids[0]).toBe('b')
  })

  it("'recent' ordena por fecha de creación descendente", () => {
    const ids = sortRecommendations(sample, 'recent').map((r) => r.id)
    expect(ids).toEqual(['c', 'a', 'b'])
  })

  it('no muta el array de entrada', () => {
    const original = [...sample]
    sortRecommendations(sample, 'visits')
    expect(sample).toEqual(original)
  })
})
