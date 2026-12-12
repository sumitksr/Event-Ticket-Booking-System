import type { ReactNode } from 'react'

/** A success message. Sticky, so it is seen from anywhere on the page. */
export function Notice({ children }: { children: ReactNode }) {
  return (
    <p
      role="status"
      className="sticky top-4 z-10 rounded-md border border-gray-400 bg-gray-200 p-3 text-sm"
    >
      {children}
    </p>
  )
}
