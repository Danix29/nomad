import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { usePlaceView } from '../../application/hooks/useRecommendations'
import { useFeedStore } from '../../application/stores/useFeedStore'
import { selectCurrentUser, useUserStore } from '../../application/stores/useUserStore'
import type { VisitMethod } from '../../domain/entities/Visit'
import { CATEGORY_LABELS, pluralize } from '../labels'
import { CategoryIcon } from '../components/CategoryIcon'
import { SaveButton } from '../components/SaveButton'

export function PlaceDetailPage(): JSX.Element {
  const { id } = useParams<{ id: string }>()
  const { place, recommendations, hasVisited } = usePlaceView(id)
  const validateVisit = useFeedStore((s) => s.validateVisit)
  const currentUser = useUserStore(selectCurrentUser)
  const isTourist = currentUser?.role === 'tourist'
  const [feedback, setFeedback] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState<ReadonlySet<string>>(() => new Set())

  if (!place) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-black/5">
        <p className="font-display text-lg font-bold text-dark">Lugar no encontrado</p>
        <Link to="/" className="mt-2 inline-block text-sm font-semibold text-accent">
          ← Volver al feed
        </Link>
      </div>
    )
  }

  async function handleValidate(recommendationId: string, method: VisitMethod): Promise<void> {
    setBusy((prev) => new Set(prev).add(recommendationId))
    try {
      const result = await validateVisit(recommendationId, method)
      setFeedback((prev) => ({ ...prev, [recommendationId]: result.message }))
    } finally {
      // Limpiar solo el id terminado (no un slot global) y siempre, incluso si rechaza:
      // así los botones de OTRA recomendación en vuelo no se reactivan por error.
      setBusy((prev) => {
        const next = new Set(prev)
        next.delete(recommendationId)
        return next
      })
    }
  }

  return (
    <div className="space-y-6">
      <Link to="/" className="text-sm font-semibold text-accent">
        ← Volver al feed
      </Link>

      <section aria-labelledby="place-title" className="rounded-2xl bg-white p-5 ring-1 ring-black/5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 id="place-title" className="font-display text-2xl font-extrabold text-dark">
              {place.name}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-mid">
              <CategoryIcon category={place.category} className="h-3.5 w-3.5" />
              {place.neighborhood} · {CATEGORY_LABELS[place.category]} ·{' '}
              <span className="tabular-nums">
                {place.lat.toFixed(4)}, {place.lng.toFixed(4)}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            {place.isAdvertised && (
              <div className="rounded-xl border-2 border-dashed border-red-400 bg-red-50 px-3 py-2">
                <span className="text-[10px] font-bold tracking-wider text-red-700">PUBLICIDAD</span>
                <p className="text-[11px] text-red-700">No afecta al ranking orgánico</p>
              </div>
            )}
            <SaveButton placeId={place.id} className="h-10 w-10 ring-1 ring-navy/15" />
          </div>
        </div>
      </section>

      <section aria-labelledby="recs-title">
        <h2 id="recs-title" className="font-display text-lg font-bold text-dark">
          Recomendaciones de vecinos ({recommendations.length})
        </h2>

        <div className="mt-3 space-y-4">
          {recommendations.length === 0 && (
            <p className="rounded-2xl bg-white p-6 text-center text-sm text-mid ring-1 ring-black/5">
              Todavía nadie ha recomendado este sitio.
            </p>
          )}

          {recommendations.map(({ recommendation, author }) => {
            const visited = hasVisited(recommendation.id)
            const message = feedback[recommendation.id]
            return (
              <article
                key={recommendation.id}
                className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5"
              >
                <p className="text-sm leading-relaxed text-dark">{recommendation.text}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-black/5 pt-3">
                  <p className="text-xs font-medium text-accent">
                    {author.name}
                    {author.isErasmus ? ' · Erasmus' : ''}
                  </p>
                  <p className="text-xs font-semibold text-mid">
                    {pluralize(recommendation.validatedVisits, 'visita', 'visitas')} · score{' '}
                    {recommendation.organicScore}
                  </p>
                </div>

                {isTourist && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={visited || busy.has(recommendation.id)}
                      onClick={() => void handleValidate(recommendation.id, 'checkin')}
                      className="rounded-full bg-gold px-4 py-2 text-xs font-semibold text-dark transition-colors hover:bg-goldLt disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {visited ? 'Visita validada ✓' : 'Validar visita (check-in)'}
                    </button>
                    {!visited && (
                      <button
                        type="button"
                        disabled={busy.has(recommendation.id)}
                        onClick={() => void handleValidate(recommendation.id, 'qr')}
                        className="rounded-full border border-navy/30 px-4 py-2 text-xs font-semibold text-navy transition-colors hover:bg-navy/5 disabled:opacity-50"
                      >
                        Con QR
                      </button>
                    )}
                  </div>
                )}

                {message && (
                  <p role="status" className="mt-2 text-xs font-medium text-emerald-700">
                    {message}
                  </p>
                )}
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}
