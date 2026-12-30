import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useFeedStore } from '../../application/stores/useFeedStore'
import { useSavedStore } from '../../application/stores/useSavedStore'
import { useMapPlaces } from '../../application/hooks/useRecommendations'
import { PLACE_CATEGORIES } from '../../domain/entities/Place'
import { CATEGORY_ACCENT, placeGradientClass } from '../visuals'
import { boundsOf } from '../mapGeometry'
import { PlaceMap } from '../components/PlaceMap'
import { CATEGORY_LABELS } from '../labels'
import { CategoryIcon } from '../components/CategoryIcon'
import { SaveButton } from '../components/SaveButton'
import { FilterBar } from '../components/FilterBar'

export function MapView(): JSX.Element {
  const allPlaces = useFeedStore((s) => s.places)
  const filters = useFeedStore((s) => s.filters)
  const setFilter = useFeedStore((s) => s.setFilter)
  const resetFilters = useFeedStore((s) => s.resetFilters)
  const savedCount = useSavedStore((s) => s.savedIds.size)
  const { places: mapPlaces } = useMapPlaces()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const neighborhoods = useMemo(
    () => [...new Set(allPlaces.map((p) => p.neighborhood))].sort(),
    [allPlaces],
  )

  const bounds = useMemo(() => boundsOf(allPlaces), [allPlaces])
  const selected = mapPlaces.find((p) => p.place.id === selectedId) ?? null

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-dark sm:text-3xl">Mapa</h1>
        <p className="mt-1 text-sm text-mid">
          {mapPlaces.length} {mapPlaces.length === 1 ? 'lugar' : 'lugares'} en el mapa. El tamaño del
          pin refleja las visitas validadas; la publicidad no altera nada aquí.
        </p>
      </div>

      <FilterBar
        filters={filters}
        neighborhoods={neighborhoods}
        resultCount={mapPlaces.length}
        savedCount={savedCount}
        onChange={setFilter}
        onReset={resetFilters}
        showSort={false}
      />

      {/* Leyenda */}
      <div className="flex flex-wrap gap-3">
        {PLACE_CATEGORIES.map((category) => (
          <span key={category} className="inline-flex items-center gap-1.5 text-sm text-mid">
            <span
              className="flex h-5 w-5 items-center justify-center rounded-full text-white"
              style={{ backgroundColor: CATEGORY_ACCENT[category] }}
            >
              <CategoryIcon category={category} className="h-3 w-3" />
            </span>
            {CATEGORY_LABELS[category]}
          </span>
        ))}
      </div>

      {/* isolate: los z-index de Leaflet no deben tapar la cabecera */}
      <div className="relative isolate h-[min(70vh,560px)] w-full overflow-hidden rounded-2xl ring-1 ring-black/10">
        <PlaceMap places={mapPlaces} bounds={bounds} selectedId={selectedId} onSelect={setSelectedId} />

        {mapPlaces.length === 0 && (
          <p className="pointer-events-none absolute inset-x-4 top-1/2 z-[1000] -translate-y-1/2 rounded-xl bg-white p-3 text-center text-sm text-mid shadow-md">
            Ningún lugar coincide con los filtros.
          </p>
        )}

        {/* Popover del lugar seleccionado */}
        {selected && (
          <div
            className="absolute left-1/2 bottom-7 z-[1000] w-[min(320px,90%)] -translate-x-1/2 rounded-2xl bg-white p-3 shadow-xl ring-1 ring-black/10"
          >
            <div className="flex items-start gap-3">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${placeGradientClass(
                  selected.place.id,
                )} text-white`}
              >
                <CategoryIcon category={selected.place.category} className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display font-bold text-dark">{selected.place.name}</p>
                <p className="text-xs text-mid">
                  {selected.place.neighborhood} · {CATEGORY_LABELS[selected.place.category]}
                </p>
                <p className="mt-0.5 text-xs font-medium text-mid">
                  {selected.recCount} rec. · {selected.visits} visitas
                  {selected.topAuthor ? ` · top: ${selected.topAuthor}` : ''}
                </p>
              </div>
              <SaveButton placeId={selected.place.id} />
            </div>
            {selected.place.isAdvertised && (
              <p className="mt-2 rounded-lg bg-red-50 px-2 py-1 text-[11px] font-medium text-red-700">
                PUBLICIDAD · no afecta al ranking
              </p>
            )}
            <Link
              to={`/place/${selected.place.id}`}
              className="mt-2 block rounded-full bg-navy py-2 text-center text-sm font-semibold text-white hover:bg-dark"
            >
              Ver detalle
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
