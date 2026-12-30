import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './presentation/layout/AppShell'
import { ResidentRoute } from './presentation/layout/ResidentRoute'
import { FeedPage } from './presentation/pages/FeedPage'
import { PlaceDetailPage } from './presentation/pages/PlaceDetailPage'
import { DashboardPage } from './presentation/pages/DashboardPage'
import { NewRecommendationPage } from './presentation/pages/NewRecommendationPage'
import { PoolSimulatorPage } from './presentation/pages/PoolSimulatorPage'

// Leaflet solo se descarga al abrir el mapa.
const MapView = lazy(() =>
  import('./presentation/pages/MapView').then((m) => ({ default: m.MapView })),
)

export default function App(): JSX.Element {
  return (
    <BrowserRouter
      basename={import.meta.env.BASE_URL}
    >
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<FeedPage />} />
          <Route
            path="/mapa"
            element={
              <Suspense fallback={<p role="status" className="text-sm text-mid">Cargando mapa…</p>}>
                <MapView />
              </Suspense>
            }
          />
          <Route path="/place/:id" element={<PlaceDetailPage />} />
          <Route
            path="/dashboard"
            element={
              <ResidentRoute>
                <DashboardPage />
              </ResidentRoute>
            }
          />
          <Route
            path="/new"
            element={
              <ResidentRoute>
                <NewRecommendationPage />
              </ResidentRoute>
            }
          />
          <Route path="/pool" element={<PoolSimulatorPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
