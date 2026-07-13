import type { PlaceCategory } from '../../domain/entities/Place'

const PATHS: Record<PlaceCategory, JSX.Element> = {
  bar: (
    <>
      <path d="M5 4h14l-7 8-7-8Z" />
      <path d="M12 12v7" />
      <path d="M8 20h8" />
    </>
  ),
  restaurant: (
    <>
      <path d="M8 3v6M11 3v6" />
      <path d="M9.5 9v12" />
      <path d="M16 3c1.6.7 2.6 2.7 2.6 5.6 0 2.4-1 3.4-2.6 3.4v9" />
    </>
  ),
  leisure: (
    <>
      <path d="M4 7h16v3.2a1.6 1.6 0 0 0 0 3.6V17H4v-3.2a1.6 1.6 0 0 0 0-3.6V7Z" />
      <path d="M13 7.5v9" strokeDasharray="2 2" />
    </>
  ),
}

interface CategoryIconProps {
  category: PlaceCategory
  className?: string
}

/** Icono lineal decorativo por categoría. */
export function CategoryIcon({ category, className = 'h-4 w-4' }: CategoryIconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {PATHS[category]}
    </svg>
  )
}
