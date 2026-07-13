/**
 * Isotipo de nomad: dos lazos entrelazados (azul + cian) con un pin de
 * localización en el centro. Decorativo (aria-hidden); el nombre accesible
 * lo aporta el wordmark de texto que lo acompaña.
 */
export function NomadLogo({ className = '' }: { className?: string }): JSX.Element {
  return (
    <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="nmBlue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6E93F0" />
          <stop offset="1" stopColor="#3B5BDB" />
        </linearGradient>
        <linearGradient id="nmCyan" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#35CFEE" />
          <stop offset="1" stopColor="#8FE6F2" />
        </linearGradient>
        <linearGradient id="nmPin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3B5BDB" />
          <stop offset="1" stopColor="#22C3E6" />
        </linearGradient>
      </defs>
      <g strokeLinecap="round">
        <path d="M26.97 74 A52 52 0 1 1 26.97 126" stroke="url(#nmBlue)" strokeWidth="13" />
        <path d="M44.3 84 A32 32 0 1 1 44.3 116" stroke="url(#nmBlue)" strokeWidth="6" />
        <path d="M173.03 126 A52 52 0 1 1 173.03 74" stroke="url(#nmCyan)" strokeWidth="13" />
        <path d="M155.7 116 A32 32 0 1 1 155.7 84" stroke="url(#nmCyan)" strokeWidth="6" />
      </g>
      <path
        fill="url(#nmPin)"
        fillRule="evenodd"
        d="M100 128 C90 106 78 96 78 82 A22 22 0 1 1 122 82 C122 96 110 106 100 128 Z M108 82 A8 8 0 1 0 92 82 A8 8 0 1 0 108 82 Z"
      />
    </svg>
  )
}
