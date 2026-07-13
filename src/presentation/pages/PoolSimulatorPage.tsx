import { useMeritPool } from '../../application/hooks/useMeritPool'
import { useLeaderboard } from '../../application/hooks/useCommunityStats'
import { PoolChart } from '../components/PoolChart'
import { Leaderboard } from '../components/Leaderboard'

const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })

export function PoolSimulatorPage(): JSX.Element {
  const { poolTotal, setPoolTotal, distribution, totalMerit } = useMeritPool()
  const leaderboard = useLeaderboard()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-dark sm:text-3xl">
          Simulador del pool de mérito
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-mid">
          Transparencia total: el fondo común se reparte entre residentes en proporción exacta a su
          mérito. La publicidad no aparece en esta ecuación.
        </p>
      </div>

      <section
        aria-labelledby="slider-title"
        className="rounded-2xl bg-navy p-5 text-white"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="slider-title" className="text-xs font-bold uppercase tracking-[0.15em] text-white/70">
            Pool mensual simulado
          </h2>
          <p className="font-display text-2xl font-extrabold text-goldLt">{euros.format(poolTotal)}</p>
        </div>
        <label htmlFor="pool-slider" className="sr-only">
          Total del pool mensual en euros
        </label>
        <input
          id="pool-slider"
          type="range"
          min={0}
          max={5000}
          step={50}
          value={poolTotal}
          onChange={(e) => setPoolTotal(Number(e.target.value))}
          className="mt-3 w-full accent-gold"
        />
        <div className="mt-1 flex justify-between text-xs text-white/60">
          <span>0 €</span>
          <span>{totalMerit} puntos de mérito en juego</span>
          <span>5.000 €</span>
        </div>
      </section>

      <section aria-labelledby="chart-title" className="rounded-2xl bg-white p-5 ring-1 ring-black/5">
        <h2 id="chart-title" className="mb-4 font-display text-lg font-bold text-dark">
          Reparto por mérito relativo
        </h2>
        <PoolChart distribution={distribution} />
        <p className="mt-4 border-t border-black/5 pt-3 text-xs text-mid">
          residentShare = (méritoResidente / méritoTotal) × poolTotal · La suma del reparto es
          exactamente el pool: el redondeo usa el método del resto mayor.
        </p>
      </section>

      <section aria-labelledby="leaderboard-title">
        <h2 id="leaderboard-title" className="mb-3 font-display text-lg font-bold text-dark">
          Ranking de Guías Locales
        </h2>
        <Leaderboard rows={leaderboard} />
      </section>
    </div>
  )
}
