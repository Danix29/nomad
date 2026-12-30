import type { CommunityStats } from '../../application/hooks/useCommunityStats'

const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })

interface StatCard {
  label: string
  /** Etiqueta para la franja compacta de móvil. */
  short: string
  value: string
  accent: string
  icon: JSX.Element
}

export function StatsBar({ stats }: { stats: CommunityStats }): JSX.Element {
  const cards: StatCard[] = [
    {
      label: 'Recomendaciones',
      short: 'Recs.',
      value: String(stats.recommendations),
      accent: '#2E75B6',
      icon: (
        <path d="M4 5h16M4 12h16M4 19h10" strokeLinecap="round" />
      ),
    },
    {
      label: 'Visitas validadas',
      short: 'Visitas',
      value: String(stats.validatedVisits),
      accent: '#2FA39B',
      icon: <path d="m5 13 4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />,
    },
    {
      label: 'Guías locales',
      short: 'Guías',
      value: String(stats.guiasLocales),
      accent: '#C9962C',
      icon: (
        <path
          d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.5 7.1 18.2 8 12.7l-4-3.9 5.5-.8L12 3Z"
          strokeLinejoin="round"
        />
      ),
    },
    {
      label: 'Pool mensual',
      short: 'Pool',
      value: euros.format(stats.poolTotal),
      accent: '#6D5AE6',
      icon: (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v8M9.5 10h3.5a1.5 1.5 0 0 1 0 3h-2a1.5 1.5 0 0 0 0 3H15" strokeLinecap="round" />
        </>
      ),
    },
  ]

  return (
    <dl className="grid grid-cols-[1fr_1fr_1fr_1.5fr] gap-1.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
      {cards.map((card) => (
        <div key={card.label} className="rounded-2xl bg-white p-2 text-center shadow-sm ring-1 ring-black/5 max-sm:px-1 sm:p-4 sm:text-left">
          <div className="flex items-center justify-center gap-2 sm:justify-start">
            <span
              className="hidden h-8 w-8 items-center justify-center rounded-lg sm:flex"
              style={{ backgroundColor: `${card.accent}1A`, color: card.accent }}
            >
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                {card.icon}
              </svg>
            </span>
            <dt className="text-[10px] font-semibold uppercase text-mid sm:text-xs sm:tracking-wide">
              <span className="max-sm:sr-only">{card.label}</span>
              <span aria-hidden="true" className="sm:hidden">
                {card.short}
              </span>
            </dt>
          </div>
          <dd className="mt-1 whitespace-nowrap font-display text-[13px] font-extrabold text-navy sm:mt-2 sm:text-2xl">{card.value}</dd>
        </div>
      ))}
    </dl>
  )
}
