import type { LeaderboardRow } from '../../application/hooks/useCommunityStats'
import { TIER_LABELS } from '../../domain/services/tierCalculator'
import { TIER_ACCENT } from '../visuals'

const MEDALS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' }

export function Leaderboard({ rows }: { rows: LeaderboardRow[] }): JSX.Element {
  const maxMerit = Math.max(...rows.map((r) => r.user.meritPoints), 1)

  return (
    <ol className="space-y-2">
      {rows.map(({ rank, user, recCount }) => {
        const accent = TIER_ACCENT[user.tier]
        return (
          <li
            key={user.id}
            className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm ring-1 ring-black/5"
          >
            <span className="w-7 shrink-0 text-center font-display text-lg font-extrabold text-navy">
              {MEDALS[rank] ?? rank}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <p className="truncate font-semibold text-dark">{user.name}</p>
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white"
                  style={{ backgroundColor: accent }}
                >
                  {TIER_LABELS[user.tier]}
                </span>
                {user.isErasmus && (
                  <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent">
                    Erasmus
                  </span>
                )}
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-navy/10">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${(user.meritPoints / maxMerit) * 100}%`, backgroundColor: accent }}
                />
              </div>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-display text-lg font-extrabold text-navy">{user.meritPoints}</p>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-mid">
                mérito · {recCount} rec.
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
