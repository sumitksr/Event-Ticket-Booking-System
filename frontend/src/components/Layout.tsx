import { Link, NavLink, Outlet } from 'react-router'
import { useAuth } from '../auth/AuthContext.ts'
import { Button } from './Button.tsx'

const linkStyle = ({ isActive }: { isActive: boolean }) =>
  `py-2 ${isActive ? 'font-medium underline underline-offset-8' : 'text-gray-600 hover:text-black'}`

/** The header shown on every page after logging in. */
export function Layout() {
  const { session, logOut } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="border-b border-gray-200 bg-white">
        {/* On phones the page links move to a second row. */}
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-3">
          <Link to="/" className="shrink-0 font-semibold">
            Event Tickets
          </Link>
          <nav className="order-last flex w-full gap-6 text-sm sm:order-none sm:w-auto">
            <NavLink to="/" className={linkStyle}>
              Events
            </NavLink>
            <NavLink to="/bookings" className={linkStyle}>
              My bookings
            </NavLink>
            {session?.user.role === 'ADMIN' && (
              <NavLink to="/admin" className={linkStyle}>
                Manage events
              </NavLink>
            )}
          </nav>
          <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-4 text-sm">
            <span className="truncate text-gray-600">{session?.user.name}</span>
            <Button variant="secondary" className="shrink-0" onClick={logOut}>
              Log out
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
