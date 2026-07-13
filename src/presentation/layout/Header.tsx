import { NavLink } from 'react-router-dom'
import { selectCurrentUser, useUserStore } from '../../application/stores/useUserStore'
import { TIER_LABELS } from '../../domain/services/tierCalculator'
import { RoleToggle } from '../components/RoleToggle'
import { NomadLogo } from '../components/NomadLogo'

const linkBase = 'rounded-full px-3 py-1.5 text-sm font-medium transition-colors'

function navClass({ isActive }: { isActive: boolean }): string {
  return `${linkBase} ${isActive ? 'bg-white/15 text-white' : 'text-white/70 hover:text-white'}`
}

export function Header(): JSX.Element {
  const currentUser = useUserStore(selectCurrentUser)
  const isResident = currentUser?.role === 'resident'

  return (
    <header className="bg-navy sticky top-0 z-40 shadow-md">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
        <NavLink to="/" className="flex items-center gap-2">
          <NomadLogo className="h-8 w-8" />
          <span className="font-display text-xl font-extrabold lowercase tracking-tight text-white">
            nomad
          </span>
        </NavLink>

        <nav aria-label="Navegación principal" className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={navClass}>
            Descubrir
          </NavLink>
          <NavLink to="/mapa" className={navClass}>
            Mapa
          </NavLink>
          <NavLink to="/pool" className={navClass}>
            Pool
          </NavLink>
          {isResident && (
            <>
              <NavLink to="/dashboard" className={navClass}>
                Mi panel
              </NavLink>
              <NavLink to="/new" className={navClass}>
                Nueva recomendación
              </NavLink>
            </>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          {currentUser && (
            <p className="hidden text-right text-xs leading-tight text-white/80 sm:block">
              <span className="block font-semibold text-white">{currentUser.name}</span>
              {isResident ? TIER_LABELS[currentUser.tier] : 'Turista'}
            </p>
          )}
          <RoleToggle />
        </div>
      </div>
    </header>
  )
}
