import type { User } from '../../domain/entities/User'
import { progressToNextTier, TIER_LABELS } from '../../domain/services/tierCalculator'

export function MeritBadge({ user }: { user: User }): JSX.Element {
  const { current, next, progress, pointsToNext } = progressToNextTier(user.meritPoints)
  const percent = Math.round(progress * 100)

  return (
    <section aria-label="Nivel de mérito" className="rounded-2xl bg-navy p-5 text-white">
      <div className="flex items-center gap-3">
        <svg className="h-8 w-8 shrink-0 text-gold" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M10 1.6 12.6 7l5.9.6-4.4 4 1.3 5.8L10 14.3l-5.4 3.1 1.3-5.8-4.4-4L7.4 7 10 1.6Z" />
        </svg>
        <div>
          <p className="font-display text-xl font-extrabold text-goldLt">{TIER_LABELS[current]}</p>
          <p className="text-sm text-white/70">
            {user.meritPoints} puntos de mérito
            {user.isErasmus ? ' · Erasmus' : ''}
          </p>
        </div>
      </div>

      <div
        role="progressbar"
        aria-label={next ? `Progreso hacia ${TIER_LABELS[next]}` : 'Nivel máximo alcanzado'}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/15"
      >
        <div className="h-full rounded-full bg-gold" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-2 text-xs text-white/70">
        {next
          ? `${percent} % — te faltan ${pointsToNext} puntos para ${TIER_LABELS[next]}`
          : 'Has alcanzado el nivel máximo: Gurú Local'}
      </p>
    </section>
  )
}
