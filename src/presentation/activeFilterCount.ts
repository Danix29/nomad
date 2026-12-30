import type { FeedFilters } from '../application/stores/useFeedStore'

/** Filtros ocultos tras el botón "Filtros" en móvil que están activos. */
export function activeFilterCount({ category, neighborhood, onlySaved }: FeedFilters): number {
  return [category !== 'all', neighborhood !== 'all', onlySaved].filter(Boolean).length
}
