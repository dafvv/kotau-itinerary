import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  hoverable?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

export function Card({
  children,
  hoverable = false,
  padding = 'md',
  className = '',
  ...props
}: CardProps) {
  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
  }

  return (
    <div
      className={`
        bg-surface-card border border-stone-200 rounded-2xl shadow-sm
        ${paddingClasses[padding]}
        ${hoverable ? 'hover:shadow-md hover:border-stone-300 transition-all duration-200' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  )
}

interface CardHeaderProps {
  eyebrow?: string
  title: string
  subtitle?: string
  action?: ReactNode
}

export function CardHeader({ eyebrow, title, subtitle, action }: CardHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4 mb-4 pb-3 border-b border-stone-200">
      <div>
        {eyebrow && (
          <span className="inline-block bg-primary-50 text-primary-900 border border-primary-200 rounded-full px-2.5 py-0.5 text-xs font-medium mb-1.5">
            {eyebrow}
          </span>
        )}
        <h3 className="text-lg font-semibold text-stone-900 leading-snug">{title}</h3>
        {subtitle && (
          <p className="text-xs text-stone-500 mt-0.5">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
