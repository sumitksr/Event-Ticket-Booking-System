import { useState, type ReactNode } from 'react'
import { AuthContext } from './AuthContext.ts'
import {
  clearSession,
  loadSession,
  saveSession,
  type Session,
} from './session.ts'

/** Remembers who is logged in, including after a page reload. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(loadSession)

  const logIn = (newSession: Session) => {
    saveSession(newSession)
    setSession(newSession)
  }
  const logOut = () => {
    clearSession()
    setSession(null)
  }

  return <AuthContext value={{ session, logIn, logOut }}>{children}</AuthContext>
}
