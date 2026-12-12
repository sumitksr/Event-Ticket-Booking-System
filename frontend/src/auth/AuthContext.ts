import { createContext, useContext } from 'react'
import type { Session } from './session.ts'

interface Auth {
  session: Session | null
  logIn: (session: Session) => void
  logOut: () => void
}

export const AuthContext = createContext<Auth | null>(null)

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be used inside AuthProvider')
  return auth
}
