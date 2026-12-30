import { divIcon, type DivIcon } from 'leaflet'
import { renderToStaticMarkup } from 'react-dom/server'
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import type { MapPlaceView } from '../../application/hooks/useRecommendations'
import { pinSize, type Bounds } from '../mapGeometry'
import { CATEGORY_ACCENT } from '../visuals'
import { CategoryIcon } from './CategoryIcon'

interface PlaceMapProps {
  places: MapPlaceView[]
  /** Encuadre fijo (todos los lugares), para que filtrar no mueva el mapa. */
  bounds: Bounds
  selectedId: string | null
  onSelect: (placeId: string | null) => void
}

function pinIcon({ place, visits, saved }: MapPlaceView, maxVisits: number, selected: boolean): DivIcon {
  const size = pinSize(visits, maxVisits)
  const ring = saved ? '#C9962C' : place.isAdvertised ? '#F87171' : '#FFFFFF'
  const scale = selected ? 'transform:scale(1.2);' : ''
  return divIcon({
    className: 'nomad-pin',
    iconSize: [size, size],
    html: `<span class="nomad-pin-dot" style="background:${CATEGORY_ACCENT[place.category]};border-color:${ring};${scale}">${renderToStaticMarkup(
      <CategoryIcon category={place.category} className="h-4 w-4" />,
    )}</span>`,
  })
}

function ClearOnClick({ onClear }: { onClear: () => void }): null {
  useMapEvents({ click: onClear })
  return null
}

export function PlaceMap({ places, bounds, selectedId, onSelect }: PlaceMapProps): JSX.Element {
  const maxVisits = Math.max(...places.map((p) => p.visits), 1)

  return (
    <MapContainer
      bounds={bounds}
      boundsOptions={{ padding: [32, 32] }}
      scrollWheelZoom={false}
      className="h-full w-full"
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        maxZoom={19}
      />
      <ClearOnClick onClear={() => onSelect(null)} />
      {places.map((view) => {
        const { place } = view
        const selected = place.id === selectedId
        return (
          <Marker
            key={place.id}
            position={[place.lat, place.lng]}
            icon={pinIcon(view, maxVisits, selected)}
            title={`${place.name}, ${place.neighborhood}`}
            zIndexOffset={selected ? 1000 : 0}
            eventHandlers={{
              click: () => onSelect(selected ? null : place.id),
              // Leaflet no convierte Enter en click: necesario para usar el mapa con teclado.
              keypress: ({ originalEvent }) => {
                if (originalEvent.key === 'Enter') onSelect(selected ? null : place.id)
              },
            }}
          />
        )
      })}
    </MapContainer>
  )
}
