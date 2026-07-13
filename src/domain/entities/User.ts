export type UserRole = 'resident' | 'tourist'

export type MeritTier = 'iniciado' | 'explorador' | 'guia_local' | 'guru_local'

export interface User {
  id: string
  name: string
  role: UserRole
  neighborhood?: string
  meritPoints: number
  tier: MeritTier
  walletBalance: number
  isErasmus?: boolean
}
