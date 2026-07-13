import { useSavedStore } from '../../application/stores/useSavedStore'

interface SaveButtonProps {
  placeId: string
  className?: string
}

/** Toggle de "guardar lugar" (favorito). Guardar no influye en el ranking orgánico. */
export function SaveButton({ placeId, className = '' }: SaveButtonProps): JSX.Element {
  const saved = useSavedStore((s) => s.savedIds.has(placeId))
  const toggle = useSavedStore((s) => s.toggle)

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? 'Quitar de guardados' : 'Guardar lugar'}
      title={saved ? 'Guardado' : 'Guardar'}
      onClick={(event) => {
        event.preventDefault()
        toggle(placeId)
      }}
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
        saved ? 'bg-gold/15 text-gold' : 'text-mid hover:bg-navy/5 hover:text-navy'
      } ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill={saved ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6 4h12a1 1 0 0 1 1 1v15l-7-4-7 4V5a1 1 0 0 1 1-1Z" />
      </svg>
    </button>
  )
}
