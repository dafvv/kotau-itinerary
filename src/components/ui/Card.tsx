import type { HTMLAttributes, ReactNode } from 'react'

export type CardTone =
  | 'default'
  | 'cream'
  | 'sky'
  | 'butter'
  | 'sage'
  | 'blush'
  | 'lavender'
  | 'peach'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  hoverable?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
  tone?: CardTone
}

const TONE_CLASSES: Record<CardTone, string> = {
  default: 'bg-surface-card border-2 border-ink-200',
  cream: 'bg-surface-cream border-2 border-ink-200',
  sky: 'bg-pastel-sky border-0',
  butter: 'bg-pastel-butter border-0',
  sage: 'bg-pastel-sage border-0',
  blush: 'bg-pastel-blush border-0',
  lavender: 'bg-pastel-lavender border-0',
  peach: 'bg-pastel-peach border-0',
}

export function Card({
  children,
  hoverable = false,
  padding = 'md',
  tone = 'default',
  className = '',
  ...props
}: CardProps) {
  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
  }

  const isLightOutlined = tone === 'default' || tone === 'cream'

  return (
    <div
      className={`
        rounded-3xl shadow-sm
        ${TONE_CLASSES[tone]}
        ${paddingClasses[padding]}
        ${
          hoverable
            ? `hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 ${
                isLightOutlined ? 'hover:border-ink-300' : ''
              }`
            : ''
        }
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  )
}

export interface CardHeaderProps {
  eyebrow?: string
  title: string
  subtitle?: string
  action?: ReactNode
}

export function CardHeader({ eyebrow, title, subtitle, action }: CardHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4 mb-4 pb-3 border-b-2 border-ink-200">
      <div>
        {eyebrow && (
          <span className="inline-block bg-pastel-sky text-pastel-sky-ink rounded-full px-2.5 py-0.5 text-xs font-medium font-ui-round mb-1.5">
            {eyebrow}
          </span>
        )}
        <h3 className="font-display text-lg font-semibold text-ink-900 leading-snug">{title}</h3>
        {subtitle && (
          <p className="text-xs text-ink-500 mt-0.5">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
