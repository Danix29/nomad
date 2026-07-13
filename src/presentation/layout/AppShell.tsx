import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { useUserStore } from '../../application/stores/useUserStore'
import { useFeedStore } from '../../application/stores/useFeedStore'
import { Header } from './Header'
import { BottomNav } from './BottomNav'

export function AppShell(): JSX.Element {
  const usersLoaded = useUserStore((s) => s.loaded)
  const feedLoaded = useFeedStore((s) => s.loaded)

  useEffect(() => {
    void useUserStore.getState().load()
    void useFeedStore.getState().load()
  }, [])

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
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 pt-6 sm:px-6 md:pb-10">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
