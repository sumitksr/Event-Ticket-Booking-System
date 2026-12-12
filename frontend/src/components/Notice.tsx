import type { ReactNode } from 'react'

/** A success message. Sticky, so it is seen from anywhere on the page. */
export function Notice({ children }: { children: ReactNode }) {
  return (
    <p
      role="status"
      className="sticky top-4 z-10 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-900 shadow-sm"
    >
      {children}
    </p>
  )
}
