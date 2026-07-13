import { Link } from 'react-router-dom'
import { selectCurrentUser, useUserStore } from '../../application/stores/useUserStore'
import { useFeedStore } from '../../application/stores/useFeedStore'
import { useMeritPool } from '../../application/hooks/useMeritPool'
import { MeritBadge } from '../components/MeritBadge'

const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })

export function DashboardPage(): JSX.Element {
  const currentUser = useUserStore(selectCurrentUser)
  const rewardsByResident = useUserStore((s) => s.rewardsByResident)
  const places = useFeedStore((s) => s.places)
  const recommendations = useFeedStore((s) => s.recommendations)
  const { walletTotalFor } = useMeritPool()

  if (!currentUser) return <p className="text-sm text-mid">Sin usuario activo.</p>

  const wallet = walletTotalFor(currentUser)
  const history = rewardsByResident[currentUser.id] ?? []
  const myRecs = recommendations
    .filter((r) => r.authorId === currentUser.id)
    .sort((a, b) => b.validatedVisits - a.validatedVisits)
  const placeName = (placeId: string): string =>
    places.find((p) => p.id === placeId)?.name ?? 'Lugar desconocido'

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-extrabold text-dark sm:text-3xl">
          Mi panel · {currentUser.name}
        </h1>
        <Link
          to="/new"
          className="rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-dark transition-colors hover:bg-goldLt"
        >
          + Nueva recomendación
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <MeritBadge user={currentUser} />

        <section aria-labelledby="wallet-title" className="rounded-2xl bg-white p-5 ring-1 ring-black/5">
          <h2 id="wallet-title" className="text-xs font-bold uppercase tracking-[0.15em] text-mid">
            Wallet del pool de mérito
          </h2>
          <p className="mt-2 font-display text-3xl font-extrabold text-navy">
            {euros.format(wallet.total)}
          </p>
          <p className="text-xs text-mid">
            {euros.format(wallet.base)} de meses anteriores + {euros.format(wallet.currentShare)} del
            mes en curso (recalculado en tiempo real)
          </p>

          <h3 className="mt-4 text-xs font-bold uppercase tracking-[0.15em] text-mid">Histórico</h3>
          <ul className="mt-1 divide-y divide-black/5">
            {history.map((entry) => (
              <li key={entry.id} className="flex justify-between py-1.5 text-sm">
                <span className="text-mid">{entry.month}</span>
                <span className="font-semibold text-dark">{euros.format(entry.amount)}</span>
              </li>
            ))}
            {history.length === 0 && <li className="py-1.5 text-sm text-mid">Aún sin recompensas.</li>}
          </ul>
        </section>
      </div>

      <section aria-labelledby="my-recs-title">
        <h2 id="my-recs-title" className="font-display text-lg font-bold text-dark">
          Mis recomendaciones ({myRecs.length})
        </h2>
        <div className="mt-3 space-y-3">
          {myRecs.length === 0 && (
            <p className="rounded-2xl bg-white p-6 text-center text-sm text-mid ring-1 ring-black/5">
              Todavía no has recomendado nada.{' '}
              <Link to="/new" className="font-semibold text-accent">
                Crea tu primera recomendación
              </Link>
              .
            </p>
          )}
          {myRecs.map((rec) => (
            <article
              key={rec.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 ring-1 ring-black/5"
            >
              <div className="min-w-0">
                <h3 className="font-semibold text-dark">
                  <Link to={`/place/${rec.placeId}`} className="hover:text-accent">
                    {placeName(rec.placeId)}
                  </Link>
                </h3>
                <p className="mt-0.5 line-clamp-1 text-sm text-mid">{rec.text}</p>
              </div>
              <div className="flex shrink-0 gap-4 text-center">
                <div>
                  <p className="font-display text-lg font-extrabold text-navy">{rec.validatedVisits}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-mid">Visitas</p>
                </div>
                <div>
                  <p className="font-display text-lg font-extrabold text-navy">{rec.organicScore}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-mid">Score</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
