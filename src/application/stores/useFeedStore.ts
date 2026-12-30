import { create } from 'zustand'
import type { Place, PlaceCategory } from '../../domain/entities/Place'
import type { Recommendation } from '../../domain/entities/Recommendation'
import type { Visit, VisitMethod } from '../../domain/entities/Visit'
import { calculateOrganicScore, MERIT_PER_VALIDATED_VISIT } from '../../domain/services/meritPool'
import type { SortCriterion } from '../../domain/services/recommendationSort'
import { canValidateVisit } from '../../domain/services/visitValidation'
import { getRepository } from '../../infrastructure/container'
import { selectCurrentUser, useUserStore } from './useUserStore'

export interface FeedFilters {
  neighborhood: string | 'all'
  category: PlaceCategory | 'all'
  search: string
  sort: SortCriterion
  onlySaved: boolean
}

export const DEFAULT_FILTERS: FeedFilters = {
  neighborhood: 'all',
  category: 'all',
  search: '',
  sort: 'score',
  onlySaved: false,
}

export interface ActionResult {
  ok: boolean
  message: string
}

interface FeedState {
  places: Place[]
  recommendations: Recommendation[]
  visits: Visit[]
  filters: FeedFilters
  loaded: boolean
  error: boolean
  load: () => Promise<void>
  setFilter: (partial: Partial<FeedFilters>) => void
  resetFilters: () => void
  validateVisit: (recommendationId: string, method: VisitMethod) => Promise<ActionResult>
  addRecommendation: (input: { placeId: string; text: string }) => Promise<ActionResult>
}

/**
 * Guard de validaciones en vuelo, keyed por `${touristId}:${recommendationId}`.
 * canValidateVisit solo ve el estado ANTES de los awaits del repositorio, así que sin
 * este candado una segunda llamada para la misma (turista, recomendación) podría colarse
 * antes de que la primera persista su Visit y duplicar visita y recompensa.
 */
const inFlightVisits = new Set<string>()

export const useFeedStore = create<FeedState>()((set, get) => ({
  places: [],
  recommendations: [],
  visits: [],
  filters: DEFAULT_FILTERS,
  loaded: false,
  error: false,

  async load() {
    set({ error: false })
    try {
      const repository = getRepository()
      const [places, recommendations, visits] = await Promise.all([
        repository.getPlaces(),
        repository.getRecommendations(),
        repository.getVisits(),
      ])
      set({ places, recommendations, visits, loaded: true })
    } catch (error) {
      console.error('[feed] load failed', error)
      set({ error: true })
    }
  },

  setFilter(partial) {
    set({ filters: { ...get().filters, ...partial } })
  },

  resetFilters() {
    set({ filters: DEFAULT_FILTERS })
  },

  // Flujo D→E→F→G del diagrama: el turista valida, la visita se persiste,
  // validatedVisits y organicScore se recalculan y el mérito viaja al autor.
  async validateVisit(recommendationId, method) {
    const userState = useUserStore.getState()
    const visitor = selectCurrentUser(userState)
    if (!visitor) return { ok: false, message: 'No hay usuario activo.' }

    const key = `${visitor.id}:${recommendationId}`
    if (inFlightVisits.has(key)) {
      return { ok: false, message: 'Estamos validando tu visita, espera un momento.' }
    }

    const check = canValidateVisit(visitor, recommendationId, get().visits)
    if (!check.ok) return { ok: false, message: check.reason }

    const recommendation = get().recommendations.find((r) => r.id === recommendationId)
    if (!recommendation) return { ok: false, message: 'Recomendación no encontrada.' }

    inFlightVisits.add(key)
    try {
      const repository = getRepository()
      const visit = await repository.addVisit({
        touristId: visitor.id,
        recommendationId,
        method,
      })

      const author = useUserStore.getState().users.find((u) => u.id === recommendation.authorId)
      const authorMeritAfter = (author?.meritPoints ?? 0) + MERIT_PER_VALIDATED_VISIT

      // Recalcular sobre el estado VIGENTE (get()/set() son síncronos, sin await entre medias),
      // no sobre el snapshot capturado antes de addVisit: validaciones seriadas acumulan bien.
      const current = get().recommendations.find((r) => r.id === recommendationId) ?? recommendation
      const validatedVisits = current.validatedVisits + 1
      const updatedRec: Recommendation = {
        ...current,
        validatedVisits,
        organicScore: calculateOrganicScore(validatedVisits, authorMeritAfter),
      }
      await repository.updateRecommendation(updatedRec)

      set((state) => ({
        visits: [...state.visits, visit],
        recommendations: state.recommendations.map((r) => (r.id === updatedRec.id ? updatedRec : r)),
      }))
      await useUserStore.getState().applyValidatedVisitReward(recommendation.authorId)

      return {
        ok: true,
        message: `Visita validada (${method === 'qr' ? 'QR' : 'check-in'}): +${MERIT_PER_VALIDATED_VISIT} puntos de mérito para ${author?.name ?? 'quien la recomendó'}.`,
      }
    } catch (error) {
      console.error('[feed] validateVisit failed', { recommendationId, method }, error)
      return { ok: false, message: 'No se pudo validar la visita. Inténtalo de nuevo.' }
    } finally {
      inFlightVisits.delete(key)
    }
  },

  async addRecommendation(input) {
    const author = selectCurrentUser(useUserStore.getState())
    if (!author || author.role !== 'resident') {
      return { ok: false, message: 'Solo los residentes pueden crear recomendaciones.' }
    }
    if (input.text.trim().length < 20) {
      return { ok: false, message: 'Cuenta un poco más: mínimo 20 caracteres.' }
    }
    if (!get().places.some((p) => p.id === input.placeId)) {
      return { ok: false, message: 'Elige un lugar de la lista.' }
    }

    const recommendation = await getRepository().addRecommendation({
      placeId: input.placeId,
      authorId: author.id,
      text: input.text.trim(),
    })
    set({ recommendations: [...get().recommendations, recommendation] })
    return { ok: true, message: 'Recomendación publicada en el feed orgánico.' }
  },
}))
