import { useEffect, useState } from 'react'

const ONE_MINUTE = 60_000

/** The current time, kept fresh so buttons switch off when an event starts. */
export function useNow() {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), ONE_MINUTE)
    return () => clearInterval(timer)
  }, [])

  return now
}
