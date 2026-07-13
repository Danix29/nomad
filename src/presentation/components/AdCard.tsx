import { Link } from 'react-router-dom'
import type { Place } from '../../domain/entities/Place'
import { CATEGORY_LABELS } from '../labels'
import { CategoryIcon } from './CategoryIcon'

export function AdCard({ place }: { place: Place }): JSX.Element {
  return (
    <article className="rounded-2xl border-2 border-dashed border-red-400 bg-red-50 p-4">
      <span className="inline-block rounded-full bg-red-100 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-red-700">
        PUBLICIDAD
      </span>
      <h3 className="mt-1.5 font-display text-base font-bold leading-tight text-dark">
        <Link to={`/place/${place.id}`} className="hover:text-accent">
          {place.name}
        </Link>
      </h3>
      <p className="flex items-center gap-1.5 text-sm text-mid">
        <CategoryIcon category={place.category} className="h-3.5 w-3.5" />
        {place.neighborhood} · {CATEGORY_LABELS[place.category]}
      </p>
      <p className="mt-2 text-xs font-medium text-red-700">
        ⚠ Este espacio no afecta al ranking de recomendaciones
      </p>
    </article>
  )
}
