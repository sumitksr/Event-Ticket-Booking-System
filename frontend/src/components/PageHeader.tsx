import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  subtitle: string
  /** An optional button on the right. */
  action?: ReactNode
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-stone-600">{subtitle}</p>
      </div>
      {action}
    </div>
  )
}
