import type { PlaceCategory } from '../domain/entities/Place'
import type { MeritTier } from '../domain/entities/User'

/** Color de acento por categoría (para iconos y pines del mapa). */
export const CATEGORY_ACCENT: Record<PlaceCategory, string> = {
  bar: '#2E75B6',
  restaurant: '#C9962C',
  leisure: '#6D5AE6',
}

/** Color por tier, para los badges de nivel. */
export const TIER_ACCENT: Record<MeritTier, string> = {
  iniciado: '#4A5568',
  explorador: '#2E75B6',
  guia_local: '#C9962C',
  guru_local: '#1F3A5F',
}

const PLACE_GRADIENTS = [
  'from-navy to-accent',
  'from-accent to-navy',
  'from-[#2E75B6] to-[#6D5AE6]',
  'from-gold to-goldLt',
  'from-[#2FA39B] to-accent',
  'from-navy to-[#6D5AE6]',
  'from-[#6D5AE6] to-accent',
]

/** Gradiente estable derivado del id del lugar (miniatura sin imágenes reales). */
export function placeGradientClass(id: string): string {
  const hash = [...id].reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  return PLACE_GRADIENTS[hash % PLACE_GRADIENTS.length]
}

/** Iniciales del lugar para la miniatura. */
export function placeInitials(name: string): string {
  return name
    .replace(/[^\p{L}\p{N} ]/gu, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')
}
