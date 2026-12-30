import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useUserStore } from '../../application/stores/useUserStore'
import { useFeedStore } from '../../application/stores/useFeedStore'
import { Header } from './Header'
import { BottomNav } from './BottomNav'
import { DemoFooter } from '../components/DemoFooter'
import { documentTitle } from '../documentTitle'

function loadData(): void {
  void useUserStore.getState().load()
  void useFeedStore.getState().load()
}

export function AppShell(): JSX.Element {
  const usersLoaded = useUserStore((s) => s.loaded)
  const feedLoaded = useFeedStore((s) => s.loaded)

  const failed = useUserStore((s) => s.error)
  const feedFailed = useFeedStore((s) => s.error)
  const places = useFeedStore((s) => s.places)
  const { pathname } = useLocation()

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    document.title = documentTitle(pathname, places)
  }, [pathname, places])

  if (failed || feedFailed) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg px-6 text-center">
        <p role="alert" className="font-display text-lg font-bold text-navy">
          No se pudo cargar nomad.
        </p>
        <button
          type="button"
          onClick={loadData}
          className="rounded-full bg-gold px-6 py-3 text-sm font-semibold text-dark hover:bg-goldLt"
        >
          Reintentar
        </button>
      </div>
    )
  }

  if (!usersLoaded || !feedLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <p role="status" className="font-display text-lg font-bold text-navy">
          Cargando nomad…
        </p>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <a
        href="#contenido"
        className="sr-only z-50 rounded-full bg-gold px-4 py-2 text-sm font-semibold text-dark focus:not-sr-only focus:fixed focus:left-2 focus:top-2"
      >
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido" tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 pt-6 sm:px-6 md:pb-10">
        <Outlet />
        <DemoFooter />
      </main>
      <BottomNav />
    </div>
  )
}
