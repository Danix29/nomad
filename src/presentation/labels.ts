import type { PlaceCategory } from '../domain/entities/Place'

/** Etiquetas de UI (singular) para las categorías de lugar. Fuente única de presentación. */
export const CATEGORY_LABELS: Record<PlaceCategory, string> = {
  bar: 'Bar',
  restaurant: 'Restaurante',
  leisure: 'Ocio',
}

/** Concordancia de número simple para contadores visibles ("1 visita" / "2 visitas"). */
export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}
