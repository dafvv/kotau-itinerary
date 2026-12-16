import type { ReactNode } from 'react'

export interface EmptyStateProps {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
  className?: string
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`bg-surface-cream border border-ink-200/80 rounded-3xl p-8 text-center flex flex-col items-center justify-center ${className}`}
    >
      <div
        className="w-13 h-13 rounded-2xl bg-pastel-sky text-pastel-sky-ink border border-pastel-sky-border flex items-center justify-center mb-4"
        aria-hidden="true"
      >
        {icon}
      </div>
      <h3 className="font-display text-base font-semibold text-ink-900">{title}</h3>
      <p className="text-sm text-ink-500 mt-1 max-w-sm">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
