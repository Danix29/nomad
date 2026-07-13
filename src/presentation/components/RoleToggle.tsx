import { selectCurrentUser, useUserStore } from '../../application/stores/useUserStore'
import type { UserRole } from '../../domain/entities/User'

const options: { role: UserRole; label: string }[] = [
  { role: 'resident', label: 'Residente' },
  { role: 'tourist', label: 'Turista' },
]

export function RoleToggle(): JSX.Element {
  const currentUser = useUserStore(selectCurrentUser)
  const switchRole = useUserStore((s) => s.switchRole)

  return (
    <div role="group" aria-label="Cambiar rol de demostración" className="flex rounded-full bg-white/10 p-1">
      {options.map(({ role, label }) => {
        const active = currentUser?.role === role
        return (
          <button
            key={role}
            type="button"
            aria-pressed={active}
            onClick={() => switchRole(role)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
              active ? 'bg-gold text-dark' : 'text-white/75 hover:text-white'
            }`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
