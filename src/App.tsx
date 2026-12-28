import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './presentation/layout/AppShell'
import { ResidentRoute } from './presentation/layout/ResidentRoute'
import { FeedPage } from './presentation/pages/FeedPage'
import { MapView } from './presentation/pages/MapView'
import { PlaceDetailPage } from './presentation/pages/PlaceDetailPage'
import { DashboardPage } from './presentation/pages/DashboardPage'
import { NewRecommendationPage } from './presentation/pages/NewRecommendationPage'
import { PoolSimulatorPage } from './presentation/pages/PoolSimulatorPage'

export default function App(): JSX.Element {
  return (
    <BrowserRouter
      basename={import.meta.env.BASE_URL}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<FeedPage />} />
          <Route path="/mapa" element={<MapView />} />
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
