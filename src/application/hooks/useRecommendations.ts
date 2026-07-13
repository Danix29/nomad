import { useMemo } from 'react'
import type { Place } from '../../domain/entities/Place'
import type { Recommendation } from '../../domain/entities/Recommendation'
import type { User } from '../../domain/entities/User'
import { rankOrganic } from '../../domain/services/meritPool'
import { sortRecommendations } from '../../domain/services/recommendationSort'
import { useFeedStore } from '../stores/useFeedStore'
import { useUserStore } from '../stores/useUserStore'
import { useSavedStore } from '../stores/useSavedStore'

export interface RecommendationView {
  recommendation: Recommendation
  place: Place
  author: User
}

/** Normaliza para buscar sin distinguir mayúsculas ni acentos (útil en español). */
const norm = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()

export interface FeedView {
  organic: RecommendationView[]
  advertisedPlaces: Place[]
  neighborhoods: string[]
  resultCount: number
  savedCount: number
  loading: boolean
}

export function useRecommendations(): FeedView {
  const places = useFeedStore((s) => s.places)
  const recommendations = useFeedStore((s) => s.recommendations)
  const filters = useFeedStore((s) => s.filters)
  const feedLoaded = useFeedStore((s) => s.loaded)
  const users = useUserStore((s) => s.users)
  const usersLoaded = useUserStore((s) => s.loaded)
  const savedIds = useSavedStore((s) => s.savedIds)

  return useMemo(() => {
    const placeById = new Map(places.map((p) => [p.id, p]))
    const userById = new Map(users.map((u) => [u.id, u]))
    const term = norm(filters.search)

    const matchesPlace = (place: Place): boolean =>
      (filters.neighborhood === 'all' || place.neighborhood === filters.neighborhood) &&
      (filters.category === 'all' || place.category === filters.category) &&
      (!filters.onlySaved || savedIds.has(place.id))

    // El orden lo decide sortRecommendations (domain): isAdvertised nunca participa.
    const organic = sortRecommendations(recommendations, filters.sort).flatMap((recommendation) => {
      const place = placeById.get(recommendation.placeId)
      const author = userById.get(recommendation.authorId)
      if (!place || !author || !matchesPlace(place)) return []
      const haystack = `${place.name} ${place.neighborhood} ${author.name} ${recommendation.text}`
      if (term && !norm(haystack).includes(term)) return []
      return [{ recommendation, place, author }]
    })

    const advertisedPlaces = places.filter(
      (p) => p.isAdvertised && matchesPlace(p) && (!term || norm(`${p.name} ${p.neighborhood}`).includes(term)),
    )

    const neighborhoods = [...new Set(places.map((p) => p.neighborhood))].sort()

    return {
      organic,
      advertisedPlaces,
      neighborhoods,
      resultCount: organic.length,
      savedCount: savedIds.size,
      loading: !feedLoaded || !usersLoaded,
    }
  }, [places, recommendations, filters, users, savedIds, feedLoaded, usersLoaded])
}

export interface MapPlaceView {
  place: Place
  recCount: number
  visits: number
  topAuthor: string | null
  saved: boolean
}

/** Lugares (con agregados) que pasan los filtros actuales, para pintarlos en el mapa. */
export function useMapPlaces(): { places: MapPlaceView[]; loading: boolean } {
  const places = useFeedStore((s) => s.places)
  const recommendations = useFeedStore((s) => s.recommendations)
  const filters = useFeedStore((s) => s.filters)
  const feedLoaded = useFeedStore((s) => s.loaded)
  const users = useUserStore((s) => s.users)
  const savedIds = useSavedStore((s) => s.savedIds)

  return useMemo(() => {
    const userById = new Map(users.map((u) => [u.id, u]))
    const term = norm(filters.search)
    const recsByPlace = new Map<string, Recommendation[]>()
    for (const rec of recommendations) {
      const list = recsByPlace.get(rec.placeId) ?? []
      list.push(rec)
      recsByPlace.set(rec.placeId, list)
    }

    const matched = places.flatMap((place) => {
      if (filters.neighborhood !== 'all' && place.neighborhood !== filters.neighborhood) return []
      if (filters.category !== 'all' && place.category !== filters.category) return []
      if (filters.onlySaved && !savedIds.has(place.id)) return []

      const recs = recsByPlace.get(place.id) ?? []
      if (term) {
        const placeHit = norm(`${place.name} ${place.neighborhood}`).includes(term)
        const recHit = recs.some((r) =>
          norm(`${r.text} ${userById.get(r.authorId)?.name ?? ''}`).includes(term),
        )
        if (!placeHit && !recHit) return []
      }

      const top = rankOrganic(recs)[0]
      return [
        {
          place,
          recCount: recs.length,
          visits: recs.reduce((sum, r) => sum + r.validatedVisits, 0),
          topAuthor: top ? (userById.get(top.authorId)?.name ?? null) : null,
          saved: savedIds.has(place.id),
        },
      ]
    })

    return { places: matched, loading: !feedLoaded }
  }, [places, recommendations, filters, users, savedIds, feedLoaded])
}

export function usePlaceView(placeId: string | undefined): {
  place: Place | null
  recommendations: RecommendationView[]
  hasVisited: (recommendationId: string) => boolean
} {
  const places = useFeedStore((s) => s.places)
  const recommendations = useFeedStore((s) => s.recommendations)
  const visits = useFeedStore((s) => s.visits)
  const users = useUserStore((s) => s.users)
  const currentUserId = useUserStore((s) => s.currentUserId)

  return useMemo(() => {
    const place = places.find((p) => p.id === placeId) ?? null
    const userById = new Map(users.map((u) => [u.id, u]))
    const views = place
      ? rankOrganic(recommendations.filter((r) => r.placeId === place.id)).flatMap((recommendation) => {
          const author = userById.get(recommendation.authorId)
          return author ? [{ recommendation, place, author }] : []
        })
      : []

    const hasVisited = (recommendationId: string): boolean =>
      visits.some((v) => v.touristId === currentUserId && v.recommendationId === recommendationId)

    return { place, recommendations: views, hasVisited }
  }, [places, recommendations, visits, users, currentUserId, placeId])
}
