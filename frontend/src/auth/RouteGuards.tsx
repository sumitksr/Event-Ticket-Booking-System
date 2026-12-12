import { Navigate, Outlet } from 'react-router'
import { useAuth } from './AuthContext.ts'

/** Shows its pages only to logged-in users. */
export function RequireLogin() {
  const { session } = useAuth()
  return session ? <Outlet /> : <Navigate to="/login" replace />
}

/** Shows login and register only to people who still need them. */
export function GuestsOnly() {
  const { session } = useAuth()
  return session ? <Navigate to="/" replace /> : <Outlet />
}
