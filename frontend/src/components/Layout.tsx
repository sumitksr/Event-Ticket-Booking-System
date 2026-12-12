import { Link, Outlet } from 'react-router'
import { useAuth } from '../auth/AuthContext.ts'

/** The header shown on every page after logging in. */
export function Layout() {
  const { session, logOut } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
          <Link to="/" className="shrink-0 font-semibold">
            Event Tickets
          </Link>
          <div className="flex min-w-0 items-center gap-4 text-sm">
            <span className="truncate text-gray-600">{session?.user.name}</span>
            <button
              type="button"
              onClick={logOut}
              className="shrink-0 rounded-md border border-gray-400 px-3 py-1.5 font-medium hover:bg-gray-100"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
