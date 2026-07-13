import { useMemo } from 'react'
import type { MeritTier, User } from '../../domain/entities/User'
import { useFeedStore } from '../stores/useFeedStore'
import { useUserStore } from '../stores/useUserStore'

export interface CommunityStats {
  recommendations: number
  validatedVisits: number
  guiasLocales: number
  residents: number
  poolTotal: number
}

const GUIDE_TIERS: MeritTier[] = ['guia_local', 'guru_local']

export function useCommunityStats(): CommunityStats {
  const recommendations = useFeedStore((s) => s.recommendations)
  const users = useUserStore((s) => s.users)
  const poolTotal = useUserStore((s) => s.poolTotal)

  return useMemo(() => {
    const residents = users.filter((u) => u.role === 'resident')
    return {
      recommendations: recommendations.length,
      validatedVisits: recommendations.reduce((sum, r) => sum + r.validatedVisits, 0),
      guiasLocales: residents.filter((r) => GUIDE_TIERS.includes(r.tier)).length,
      residents: residents.length,
      poolTotal,
    }
  }, [recommendations, users, poolTotal])
}

export interface LeaderboardRow {
  rank: number
  user: User
  recCount: number
}

/** Ranking de residentes por mérito (con nº de recomendaciones), para la vista de comunidad. */
export function useLeaderboard(): LeaderboardRow[] {
  const recommendations = useFeedStore((s) => s.recommendations)
  const users = useUserStore((s) => s.users)

  return useMemo(() => {
    const recsByAuthor = new Map<string, number>()
    for (const rec of recommendations) {
      recsByAuthor.set(rec.authorId, (recsByAuthor.get(rec.authorId) ?? 0) + 1)
    }

    return users
      .filter((u) => u.role === 'resident')
      .sort((a, b) => b.meritPoints - a.meritPoints)
      .map((user, index) => ({
        rank: index + 1,
        user,
        recCount: recsByAuthor.get(user.id) ?? 0,
      }))
  }, [recommendations, users])
}
