import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFeedStore } from '../../application/stores/useFeedStore'
import { isPlaceCategory, type PlaceCategory } from '../../domain/entities/Place'
import { pluralize } from '../labels'

const inputClass =
  'w-full rounded-xl border border-navy/20 bg-white px-4 py-2.5 text-sm text-dark placeholder:text-mid'

export function NewRecommendationPage(): JSX.Element {
  const places = useFeedStore((s) => s.places)
  const addRecommendation = useFeedStore((s) => s.addRecommendation)
  const navigate = useNavigate()

  const [category, setCategory] = useState<PlaceCategory | 'all'>('all')
  const [placeName, setPlaceName] = useState('')
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const options = useMemo(
    () => places.filter((p) => category === 'all' || p.category === category),
    [places, category],
  )
  const selectedPlace = useMemo(
    () => places.find((p) => p.name.toLowerCase() === placeName.trim().toLowerCase()) ?? null,
    [places, placeName],
  )

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    setError(null)

    if (!selectedPlace) {
      setError('Elige un lugar de la lista de sugerencias.')
      return
    }
    if (text.trim().length < 20) {
      setError('Cuenta un poco más: la recomendación necesita al menos 20 caracteres.')
      return
    }

    setSaving(true)
    try {
      const result = await addRecommendation({ placeId: selectedPlace.id, text })
      if (!result.ok) {
        setError(result.message)
        return
      }
      navigate('/dashboard')
    } catch {
      setError('No se pudo publicar la recomendación. Inténtalo de nuevo.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-display text-2xl font-extrabold text-dark sm:text-3xl">
        Nueva recomendación
      </h1>
      <p className="mt-1 text-sm text-mid">
        Comparte un sitio que de verdad merece la pena. Tu mérito crece con cada visita validada.
      </p>

      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 space-y-5">
        <div>
          <label htmlFor="category" className="mb-1 block text-sm font-semibold text-dark">
            Categoría
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => {
              const value = e.target.value
              setCategory(value === 'all' || isPlaceCategory(value) ? value : 'all')
            }}
            className={inputClass}
          >
            <option value="all">Todas</option>
            <option value="bar">Bares</option>
            <option value="restaurant">Restaurantes</option>
            <option value="leisure">Ocio</option>
          </select>
        </div>

        <div>
          <label htmlFor="place" className="mb-1 block text-sm font-semibold text-dark">
            Lugar
          </label>
          <input
            id="place"
            list="places-list"
            value={placeName}
            onChange={(e) => setPlaceName(e.target.value)}
            placeholder="Empieza a escribir y elige de la lista…"
            autoComplete="off"
            className={inputClass}
            aria-describedby="place-hint"
          />
          <datalist id="places-list">
            {options.map((p) => (
              <option key={p.id} value={p.name}>
                {p.neighborhood}
              </option>
            ))}
          </datalist>
          <p id="place-hint" className="mt-1 text-xs text-mid">
            {selectedPlace
              ? `Seleccionado: ${selectedPlace.name} (${selectedPlace.neighborhood})`
              : pluralize(options.length, 'lugar disponible', 'lugares disponibles')}
          </p>
        </div>

        <div>
          <label htmlFor="rec-text" className="mb-1 block text-sm font-semibold text-dark">
            Tu recomendación
          </label>
          <textarea
            id="rec-text"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="¿Qué lo hace especial? ¿Cuándo ir? ¿Qué pedir?"
            className={inputClass}
            aria-describedby="text-hint"
          />
          <p id="text-hint" className="mt-1 text-xs text-mid">
            {text.trim().length} / mínimo 20 caracteres
          </p>
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-gold px-6 py-3 text-sm font-semibold text-dark transition-colors hover:bg-goldLt disabled:opacity-50"
        >
          {saving ? 'Publicando…' : 'Publicar recomendación'}
        </button>
      </form>
    </div>
  )
}
