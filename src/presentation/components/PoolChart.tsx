import type { Distribution } from '../../domain/services/meritPool'

const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })
const percent = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export function PoolChart({ distribution }: { distribution: Distribution[] }): JSX.Element {
  const sorted = [...distribution].sort((a, b) => b.amount - a.amount)
  const maxShare = Math.max(...sorted.map((d) => d.share), 0.0001)

  return (
    <div className="space-y-3">
      {sorted.map((d) => (
        <div key={d.residentId}>
          <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
            <span className="font-semibold text-dark">{d.residentName}</span>
            <span className="font-display font-bold text-navy">{euros.format(d.amount)}</span>
          </div>
          <div className="h-4 w-full overflow-hidden rounded-full bg-navy/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-gold to-goldLt transition-[width] duration-300"
              style={{ width: `${Math.max(2, (d.share / maxShare) * 100)}%` }}
            />
          </div>
          <p className="mt-0.5 text-xs text-mid">
            {d.meritPoints} pts de mérito · {percent.format(d.share * 100)} % del pool
          </p>
        </div>
      ))}
    </div>
  )
}
