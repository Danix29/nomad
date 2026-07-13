import { Link } from 'react-router-dom'
import type { RecommendationView } from '../../application/hooks/useRecommendations'
import { CATEGORY_LABELS, pluralize } from '../labels'
import { placeGradientClass } from '../visuals'
import { CategoryIcon } from './CategoryIcon'
import { SaveButton } from './SaveButton'

export function RecCard({ view }: { view: RecommendationView }): JSX.Element {
  const { recommendation, place, author } = view

  return (
    <article className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 transition-shadow hover:shadow-md">
      <div className="flex items-start gap-3">
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${placeGradientClass(
            place.id,
          )} text-white`}
          aria-hidden="true"
        >
          <CategoryIcon category={place.category} className="h-6 w-6" />
        </span>

        <div className="min-w-0 flex-1">
          <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-emerald-700">
            RECOMENDADO
          </span>
          <h3 className="mt-1.5 font-display text-lg font-bold leading-tight text-dark">
            <Link to={`/place/${place.id}`} className="hover:text-accent">
              {place.name}
            </Link>
          </h3>
          <p className="flex items-center gap-1.5 text-sm text-mid">
            <CategoryIcon category={place.category} className="h-3.5 w-3.5" />
            {place.neighborhood} · {CATEGORY_LABELS[place.category]}
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2">
          <SaveButton placeId={place.id} />
          <div className="rounded-xl bg-navy px-3 py-1.5 text-center">
            <p className="text-[9px] font-semibold uppercase tracking-wide text-white/60">Score</p>
            <p className="font-display text-lg font-extrabold text-goldLt">
              {recommendation.organicScore}
            </p>
          </div>
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-dark">{recommendation.text}</p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-black/5 pt-3">
        <p className="text-xs font-medium text-accent">
          Recomendado por {author.name}
          {author.isErasmus ? ' · Erasmus' : ''}
        </p>
        <p className="text-xs font-semibold text-mid">
          {pluralize(recommendation.validatedVisits, 'visita validada', 'visitas validadas')}
        </p>
      </div>
    </article>
  )
}
