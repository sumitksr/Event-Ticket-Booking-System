export interface User {
  id: number
  name: string
  email: string
  role: 'USER' | 'ADMIN'
}

export interface Session {
  token: string
  user: User
}

const STORAGE_KEY = 'session'

/**
 * Reads the expiry date inside the token. This only decides which page to
 * show: the API checks the token properly on every request.
 */
function hasExpired(token: string) {
  const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  return JSON.parse(atob(payload)).exp * 1000 <= Date.now()
}

export function loadSession(): Session | null {
  try {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    return session && !hasExpired(session.token) ? session : null
  } catch {
    return null // Unreadable data counts as being logged out.
  }
}

export function saveSession(session: Session) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY)
}
