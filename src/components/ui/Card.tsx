import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  emphasized?: boolean
  hoverable?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
  accentColor?: 'red' | 'blue' | 'yellow'
}

export function Card({
  children,
  emphasized = false,
  hoverable = false,
  padding = 'md',
  accentColor,
  className = '',
  ...props
}: CardProps) {
  const paddingClasses = {
    none: '',
    sm: 'p-3',
    md: 'p-5',
    lg: 'p-8',
  }

  return (
    <div
      className={`
        rounded-none bg-white relative
        ${emphasized 
          ? 'border-2 border-neutral-900 shadow-hard-4 lg:border-4 lg:shadow-hard-8' 
          : 'border-2 border-neutral-900 shadow-hard'
        }
        ${paddingClasses[padding]}
        ${hoverable ? 'cursor-pointer hover:-translate-y-1 transition-transform duration-200' : ''}
        ${className}
      `}
      {...props}
    >
      {accentColor && <div className={`absolute top-2 right-2 w-2 h-2 bg-bauhaus-${accentColor}`} />}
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
    <div className="flex items-start justify-between gap-4 mb-4 pb-2 border-b-4 border-neutral-900">
      <div>
        {eyebrow && (
          <span className="inline-block bg-bauhaus-yellow/20 text-bauhaus-blue border border-bauhaus-blue px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] mb-1.5">
            {eyebrow}
          </span>
        )}
        <h3 className="font-display text-[18px] font-bold text-neutral-900 leading-snug">{title}</h3>
        {subtitle && (
          <p className="text-xs text-neutral-600 mt-0.5">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
