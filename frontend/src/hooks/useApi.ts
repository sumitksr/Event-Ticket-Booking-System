import { useCallback } from 'react'
import { ApiError, sendRequest, type RequestOptions } from '../api.ts'
import { useAuth } from '../auth/AuthContext.ts'

/** Returns a function that calls the API as the logged-in user. */
export function useApi() {
  const { session, logOut } = useAuth()
  const token = session?.token

  return useCallback(
    async <Reply>(path: string, options?: RequestOptions) => {
      try {
        return await sendRequest<Reply>(path, { ...options, token })
      } catch (error) {
        // The token has expired, so go back to the login page.
        if (error instanceof ApiError && error.status === 401) logOut()
        throw error
      }
    },
    [token, logOut],
  )
}
