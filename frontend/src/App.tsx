import { Navigate, Route, Routes } from 'react-router'
import { AuthProvider } from './auth/AuthProvider.tsx'
import { GuestsOnly, RequireAdmin, RequireLogin } from './auth/RouteGuards.tsx'
import { Layout } from './components/Layout.tsx'
import { AdminPage } from './pages/AdminPage.tsx'
import { BookingsPage } from './pages/BookingsPage.tsx'
import { EventsPage } from './pages/EventsPage.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { RegisterPage } from './pages/RegisterPage.tsx'

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<GuestsOnly />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
        <Route element={<RequireLogin />}>
          <Route element={<Layout />}>
            <Route path="/" element={<EventsPage />} />
            <Route path="/bookings" element={<BookingsPage />} />
            <Route element={<RequireAdmin />}>
              <Route path="/admin" element={<AdminPage />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}

export default App
