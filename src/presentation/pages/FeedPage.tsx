import { useFeedStore } from '../../application/stores/useFeedStore'
import { useRecommendations } from '../../application/hooks/useRecommendations'
import { useCommunityStats } from '../../application/hooks/useCommunityStats'
import { RecCard } from '../components/RecCard'
import { AdCard } from '../components/AdCard'
import { FilterBar } from '../components/FilterBar'
import { StatsBar } from '../components/StatsBar'

export function FeedPage(): JSX.Element {
  const { organic, advertisedPlaces, neighborhoods, resultCount, savedCount } = useRecommendations()
  const filters = useFeedStore((s) => s.filters)
  const setFilter = useFeedStore((s) => s.setFilter)
  const resetFilters = useFeedStore((s) => s.resetFilters)
  const stats = useCommunityStats()

  return (
    <div className="space-y-6">
      <section aria-labelledby="feed-title">
        <h1 id="feed-title" className="font-display text-2xl font-extrabold text-dark sm:text-3xl">
          Descubrir
        </h1>
        <p className="mt-1 text-sm text-mid">
          Feed orgánico ordenado solo por mérito y visitas validadas. Sin pay-to-rank.
        </p>
      </section>

      <StatsBar stats={stats} />

      <FilterBar
        filters={filters}
        neighborhoods={neighborhoods}
        resultCount={resultCount}
        savedCount={savedCount}
        onChange={setFilter}
        onReset={resetFilters}
      />

      <section aria-labelledby="organic-title">
        <h2 id="organic-title" className="sr-only">
          Recomendaciones orgánicas
        </h2>
        <div className="space-y-4">
          {organic.length === 0 ? (
            <p className="rounded-2xl bg-white p-6 text-center text-sm text-mid ring-1 ring-black/5">
              {filters.onlySaved
                ? 'No has guardado ningún lugar que coincida con estos filtros.'
                : 'No hay recomendaciones con estos filtros. Prueba a ampliarlos.'}
            </p>
          ) : (
            organic.map((view) => <RecCard key={view.recommendation.id} view={view} />)
          )}
        </div>
      </section>

      {advertisedPlaces.length > 0 && (
        <section aria-labelledby="ad-rail-title" className="border-t border-black/10 pt-6">
          <h2 id="ad-rail-title" className="text-xs font-bold uppercase tracking-[0.2em] text-mid">
            Publicidad
          </h2>
          <p className="mt-1 text-xs text-mid">
            Carril separado del feed orgánico: pagar nunca cambia el ranking.
          </p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {advertisedPlaces.map((place) => (
              <AdCard key={place.id} place={place} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
