import { create } from 'zustand'
import type { User, UserRole } from '../../domain/entities/User'
import type { RewardEntry } from '../../domain/entities/Reward'
import { DEFAULT_POOL_TOTAL, MERIT_PER_VALIDATED_VISIT } from '../../domain/services/meritPool'
import { calculateTier } from '../../domain/services/tierCalculator'
import { getRepository } from '../../infrastructure/container'

interface UserState {
  users: User[]
  rewardsByResident: Record<string, RewardEntry[]>
  currentUserId: string | null
  poolTotal: number
  loaded: boolean
  error: boolean
  load: () => Promise<void>
  switchRole: (role: UserRole) => void
  applyValidatedVisitReward: (authorId: string) => Promise<void>
  setPoolTotal: (total: number) => void
}

export const useUserStore = create<UserState>()((set, get) => ({
  users: [],
  rewardsByResident: {},
  currentUserId: null,
  poolTotal: DEFAULT_POOL_TOTAL,
  loaded: false,
  error: false,

  async load() {
    set({ error: false })
    try {
      const repository = getRepository()
      const users = await repository.getUsers()
      const rewardsByResident: Record<string, RewardEntry[]> = {}
      for (const user of users.filter((u) => u.role === 'resident')) {
        rewardsByResident[user.id] = await repository.getRewardHistory(user.id)
      }
      set({
        users,
        rewardsByResident,
        currentUserId: users.find((u) => u.role === 'resident')?.id ?? null,
        loaded: true,
      })
    } catch (error) {
      console.error('[users] load failed', error)
      set({ error: true })
    }
  },

  switchRole(role) {
    const target = get().users.find((u) => u.role === role)
    if (target) set({ currentUserId: target.id })
  },

  // Pasos G→H→I del flujo: mérito del autor ++, recálculo de tier; el pool y
  // el wallet mostrado se derivan de users+poolTotal, así que se actualizan solos.
  async applyValidatedVisitReward(authorId) {
    const author = get().users.find((u) => u.id === authorId)
    if (!author || author.role !== 'resident') return

    // Actualización FUNCIONAL (no read-modify-write sobre un snapshot previo a un await):
    // dos recompensas concurrentes al mismo autor suman ambas (+20) en vez de pisarse (+10).
    set((state) => ({
      users: state.users.map((u) => {
        if (u.id !== authorId) return u
        const meritPoints = u.meritPoints + MERIT_PER_VALIDATED_VISIT
        return { ...u, meritPoints, tier: calculateTier(meritPoints) }
      }),
    }))
    const persisted = get().users.find((u) => u.id === authorId)
    if (persisted) await getRepository().updateUser(persisted)
  },

  setPoolTotal(total) {
    set({ poolTotal: Math.max(0, total) })
  },
}))

export function selectCurrentUser(state: UserState): User | null {
  return state.users.find((u) => u.id === state.currentUserId) ?? null
}
