import { useState, type ReactNode } from 'react'
import { isPlaceCategory, PLACE_CATEGORIES } from '../../domain/entities/Place'
import { SORT_LABELS, type SortCriterion } from '../../domain/services/recommendationSort'
import type { FeedFilters } from '../../application/stores/useFeedStore'
import { DEFAULT_FILTERS } from '../../application/stores/useFeedStore'
import { CATEGORY_LABELS } from '../labels'
import { activeFilterCount } from '../activeFilterCount'
import { CategoryIcon } from './CategoryIcon'

interface FilterBarProps {
  filters: FeedFilters
  neighborhoods: string[]
  resultCount: number
  savedCount: number
  onChange: (partial: Partial<FeedFilters>) => void
  onReset: () => void
  /** El orden no aplica a vistas sin lista (mapa). */
  showSort?: boolean
}

const SORT_ORDER: SortCriterion[] = ['score', 'visits', 'recent']

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}): JSX.Element {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
        active
          ? 'bg-navy text-white shadow-sm'
          : 'bg-white text-mid ring-1 ring-navy/15 hover:ring-navy/35'
      }`}
    >
      {children}
    </button>
  )
}

export function FilterBar({
  filters,
  neighborhoods,
  resultCount,
  savedCount,
  onChange,
  onReset,
  showSort = true,
}: FilterBarProps): JSX.Element {
  const [open, setOpen] = useState(false)
  const activeCount = activeFilterCount(filters)
  // En móvil los chips se pliegan para que la primera recomendación se vea al entrar.
  const collapsible = open ? '' : 'max-sm:hidden'
  const isDefault =
    filters.neighborhood === DEFAULT_FILTERS.neighborhood &&
    filters.category === DEFAULT_FILTERS.category &&
    filters.search === DEFAULT_FILTERS.search &&
    filters.sort === DEFAULT_FILTERS.sort &&
    filters.onlySaved === DEFAULT_FILTERS.onlySaved

  return (
    <section
      aria-label="Filtros del feed"
      className="space-y-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-black/5 sm:space-y-4 sm:p-4"
    >
      {/* Buscador */}
      <div className="flex gap-2">
      <div className="relative min-w-0 flex-1">
        <svg
          viewBox="0 0 24 24"
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mid"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.2-3.2" />
        </svg>
        <label htmlFor="feed-search" className="sr-only">
          Buscar lugar, barrio, guía o recomendación
        </label>
        <input
          id="feed-search"
          type="search"
          value={filters.search}
          onChange={(e) => onChange({ search: e.target.value })}
          placeholder="Sitio, barrio o guía…"
          className="w-full rounded-xl border border-navy/15 bg-bg py-2.5 pl-10 pr-3 text-base text-dark placeholder:text-mid sm:text-sm"
        />
      </div>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="shrink-0 rounded-xl border border-navy/15 px-3 text-sm font-semibold text-navy sm:hidden"
        >
          Filtros{activeCount > 0 ? ` (${activeCount})` : ''}
        </button>
      </div>

      {/* Categorías */}
      <div className={`flex flex-wrap gap-2 ${collapsible}`}>
        <Chip active={filters.category === 'all'} onClick={() => onChange({ category: 'all' })}>
          Todas
        </Chip>
        {PLACE_CATEGORIES.map((category) => (
          <Chip
            key={category}
            active={filters.category === category}
            onClick={() =>
              onChange({ category: isPlaceCategory(category) ? category : 'all' })
            }
          >
            <CategoryIcon category={category} className="h-4 w-4" />
            {CATEGORY_LABELS[category]}
          </Chip>
        ))}
      </div>

      {/* Barrios */}
      <div className={`flex flex-wrap gap-2 ${collapsible}`}>
        <Chip active={filters.neighborhood === 'all'} onClick={() => onChange({ neighborhood: 'all' })}>
          Todos los barrios
        </Chip>
        {neighborhoods.map((n) => (
          <Chip key={n} active={filters.neighborhood === n} onClick={() => onChange({ neighborhood: n })}>
            {n}
          </Chip>
        ))}
      </div>

      {/* Orden + guardados + contador */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-black/5 pt-3">
        <div className={`flex flex-wrap items-center gap-x-4 gap-y-3 ${collapsible}`}>
          {showSort && (
            <div role="group" aria-label="Ordenar por" className="flex rounded-full bg-bg p-1">
              {SORT_ORDER.map((criterion) => (
                <button
                  key={criterion}
                  type="button"
                  aria-pressed={filters.sort === criterion}
                  onClick={() => onChange({ sort: criterion })}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    filters.sort === criterion ? 'bg-navy text-white' : 'text-mid hover:text-navy'
                  }`}
                >
                  {SORT_LABELS[criterion]}
                </button>
              ))}
            </div>
          )}

          <Chip active={filters.onlySaved} onClick={() => onChange({ onlySaved: !filters.onlySaved })}>
            <span aria-hidden="true">★</span> Guardados{savedCount > 0 ? ` (${savedCount})` : ''}
          </Chip>
        </div>

        <div className="ml-auto flex items-center gap-3">
          <span aria-live="polite" className="text-sm font-medium text-mid">
            {resultCount} {resultCount === 1 ? 'resultado' : 'resultados'}
          </span>
          {!isDefault && (
            <button
              type="button"
              onClick={onReset}
              className="text-sm font-semibold text-accent hover:underline"
            >
              Limpiar
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
