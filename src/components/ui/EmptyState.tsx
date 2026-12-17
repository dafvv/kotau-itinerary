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
      className={`bg-paper crest-hairline rounded-[28px] p-10 text-center flex flex-col items-center justify-center ${className}`}
    >
      <div
        className="w-14 h-14 rounded-[18px] bg-crest-sky/25 text-ink-900 flex items-center justify-center mb-4"
        aria-hidden="true"
      >
        {icon}
      </div>
      <h3 className="font-display text-xl font-black text-ink-900">{title}</h3>
      <p className="text-[15px] text-ink-600 mt-2 max-w-md">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
