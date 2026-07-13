export type PlaceCategory = 'bar' | 'restaurant' | 'leisure'

export interface Place {
  id: string
  name: string
  category: PlaceCategory
  neighborhood: string
  lat: number
  lng: number
  isAdvertised: boolean
}

export const PLACE_CATEGORIES: readonly PlaceCategory[] = ['bar', 'restaurant', 'leisure']

export function isPlaceCategory(value: string): value is PlaceCategory {
  return (PLACE_CATEGORIES as readonly string[]).includes(value)
}
