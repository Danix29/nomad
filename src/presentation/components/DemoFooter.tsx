import { browserStorage, removeKeys, STORAGE_KEYS } from '../../shared/storage'

function resetDemo(): void {
  if (!window.confirm('¿Borrar tus guardados, visitas y recomendaciones de la demo?')) return
  removeKeys(browserStorage(), Object.values(STORAGE_KEYS))
  window.location.reload()
}

export function DemoFooter(): JSX.Element {
  return (
    <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-4 text-xs text-mid">
      <p>Prototipo de demostración: tus cambios se guardan solo en este navegador.</p>
      <button type="button" onClick={resetDemo} className="py-2 font-semibold text-accent hover:underline">
        Reiniciar demo
      </button>
    </footer>
  )
}
