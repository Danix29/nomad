import { NavLink } from 'react-router-dom'
import { selectCurrentUser, useUserStore } from '../../application/stores/useUserStore'

interface NavItem {
  to: string
  label: string
  end?: boolean
}

function itemClass({ isActive }: { isActive: boolean }): string {
  return `flex flex-1 flex-col items-center gap-0.5 rounded-lg py-2 text-[11px] font-medium ${
    isActive ? 'text-goldLt' : 'text-white/60'
  }`
}

export function BottomNav(): JSX.Element {
  const currentUser = useUserStore(selectCurrentUser)
  const isResident = currentUser?.role === 'resident'

  const items: NavItem[] = [
    { to: '/', label: 'Feed', end: true },
    { to: '/mapa', label: 'Mapa' },
    { to: '/pool', label: 'Pool' },
    ...(isResident
      ? [
          { to: '/dashboard', label: 'Panel' },
          { to: '/new', label: 'Nueva' },
        ]
      : []),
  ]

  return (
    <nav
      aria-label="Navegación principal móvil"
      className="bg-navy fixed inset-x-0 bottom-0 z-40 flex px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1 shadow-[0_-4px_16px_rgba(15,28,46,0.25)] md:hidden"
    >
      {items.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.end} className={itemClass}>
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}
