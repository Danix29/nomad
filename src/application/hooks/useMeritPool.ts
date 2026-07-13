import { useMemo } from 'react'
import type { User } from '../../domain/entities/User'
import {
  calculatePoolDistribution,
  type Distribution,
} from '../../domain/services/meritPool'
import { useUserStore } from '../stores/useUserStore'

export interface MeritPoolView {
  poolTotal: number
  setPoolTotal: (total: number) => void
  distribution: Distribution[]
  totalMerit: number
  /** Balance mostrado = histórico acumulado (walletBalance) + parte del mes en curso. */
  walletTotalFor: (user: User) => { base: number; currentShare: number; total: number }
}

export function useMeritPool(): MeritPoolView {
  const users = useUserStore((s) => s.users)
  const poolTotal = useUserStore((s) => s.poolTotal)
  const setPoolTotal = useUserStore((s) => s.setPoolTotal)

  return useMemo(() => {
    const residents = users.filter((u) => u.role === 'resident')
    const distribution = calculatePoolDistribution(residents, poolTotal)
    const totalMerit = residents.reduce((sum, r) => sum + r.meritPoints, 0)

    const walletTotalFor = (user: User): { base: number; currentShare: number; total: number } => {
      const currentShare = distribution.find((d) => d.residentId === user.id)?.amount ?? 0
      return {
        base: user.walletBalance,
        currentShare,
        total: Math.round((user.walletBalance + currentShare) * 100) / 100,
      }
    }

    return { poolTotal, setPoolTotal, distribution, totalMerit, walletTotalFor }
  }, [users, poolTotal, setPoolTotal])
}
