import type { Recommendation } from '../entities/Recommendation'
import { rankOrganic } from './meritPool'

export type SortCriterion = 'score' | 'visits' | 'recent'

export const SORT_LABELS: Record<SortCriterion, string> = {
  score: 'Mejor valoradas',
  visits: 'Más visitadas',
  recent: 'Más recientes',
}

/**
 * Ordena el feed según el criterio elegido. Ninguna variante mira isAdvertised:
 * la publicidad no puede alterar el orden por construcción (igual que rankOrganic).
 */
export function sortRecommendations(
  recommendations: Recommendation[],
  criterion: SortCriterion,
): Recommendation[] {
  switch (criterion) {
    case 'visits':
      return [...recommendations].sort(
        (a, b) =>
          b.validatedVisits - a.validatedVisits ||
          b.organicScore - a.organicScore ||
          b.createdAt.getTime() - a.createdAt.getTime(),
      )
    case 'recent':
      return [...recommendations].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    case 'score':
    default:
      return rankOrganic(recommendations)
  }
}
