import type { ReactNode } from 'react'

/** Fills the place of a list that is empty or still loading. */
export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-stone-300 px-4 py-12 text-center text-stone-600">
      {children}
    </p>
  )
}
