import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useFeedStore } from '../../application/stores/useFeedStore'
import { useSavedStore } from '../../application/stores/useSavedStore'
import { useMapPlaces } from '../../application/hooks/useRecommendations'
import { PLACE_CATEGORIES } from '../../domain/entities/Place'
import { CATEGORY_ACCENT, placeGradientClass } from '../visuals'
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

  // Proyección a % dentro del lienzo a partir del bounding box de TODOS los lugares
  // (así los pines no se mueven al filtrar). Latitud invertida: norte arriba.
  const project = useMemo(() => {
    const lats = allPlaces.map((p) => p.lat)
    const lngs = allPlaces.map((p) => p.lng)
    const minLat = Math.min(...lats)
    const maxLat = Math.max(...lats)
    const minLng = Math.min(...lngs)
    const maxLng = Math.max(...lngs)
    return (lat: number, lng: number) => ({
      left: 8 + ((lng - minLng) / (maxLng - minLng || 1)) * 84,
      top: 8 + ((maxLat - lat) / (maxLat - minLat || 1)) * 84,
    })
  }, [allPlaces])

  const maxVisits = Math.max(...mapPlaces.map((p) => p.visits), 1)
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

      {/* Lienzo del mapa */}
      <div
        className="relative w-full overflow-hidden rounded-2xl ring-1 ring-black/10"
        style={{
          height: 'min(70vh, 560px)',
          backgroundColor: '#EAF0F7',
          backgroundImage:
            'linear-gradient(rgba(31,58,95,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(31,58,95,0.06) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
        onClick={() => setSelectedId(null)}
      >
        {mapPlaces.length === 0 && (
          <p className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-mid">
            Ningún lugar coincide con los filtros.
          </p>
        )}

        {mapPlaces.map(({ place, visits, saved }) => {
          const pos = project(place.lat, place.lng)
          const size = 22 + (visits / maxVisits) * 22
          const isSelected = place.id === selectedId
          return (
            <button
              key={place.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setSelectedId(isSelected ? null : place.id)
              }}
              aria-label={`${place.name}, ${place.neighborhood}`}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform hover:scale-110 focus-visible:scale-110"
              style={{
                left: `${pos.left}%`,
                top: `${pos.top}%`,
                zIndex: isSelected ? 30 : 10,
              }}
            >
              <span
                className="flex items-center justify-center rounded-full text-white shadow-md ring-2 ring-white"
                style={{
                  width: size,
                  height: size,
                  backgroundColor: CATEGORY_ACCENT[place.category],
                  outline: saved ? '2px solid #C9962C' : undefined,
                  outlineOffset: 2,
                  boxShadow: place.isAdvertised ? '0 0 0 2px #F87171 inset' : undefined,
                }}
              >
                <CategoryIcon category={place.category} className="h-3.5 w-3.5" />
              </span>
            </button>
          )
        })}

        {/* Popover del lugar seleccionado */}
        {selected && (
          <div
            className="absolute left-1/2 bottom-3 z-40 w-[min(320px,90%)] -translate-x-1/2 rounded-2xl bg-white p-3 shadow-xl ring-1 ring-black/10"
            onClick={(e) => e.stopPropagation()}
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
