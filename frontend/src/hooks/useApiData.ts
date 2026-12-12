import { useCallback, useEffect, useState } from 'react'
import { useApi } from './useApi.ts'

/** Loads data from the API, again whenever the path changes or on reload(). */
export function useApiData<Data>(path: string) {
  const callApi = useApi()
  const [data, setData] = useState<Data>()
  const [error, setError] = useState('')
  const [reloads, setReloads] = useState(0)

  useEffect(() => {
    // Ignores a slow reply once a newer request has replaced it.
    let isCurrent = true
    callApi<Data>(path).then(
      (reply) => {
        if (!isCurrent) return
        setData(reply)
        setError('')
      },
      (error: Error) => {
        if (isCurrent) setError(error.message)
      },
    )
    return () => {
      isCurrent = false
    }
  }, [callApi, path, reloads])

  const reload = useCallback(() => setReloads((count) => count + 1), [])
  return { data, error, reload }
}
