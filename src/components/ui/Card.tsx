import type { HTMLAttributes, ReactNode } from 'react'

export type CardTone =
  | 'default'
  | 'cream'
  | 'field'
  | 'sky'
  | 'butter'
  | 'sage'
  | 'coral'
  | 'blush'
  | 'lavender'
  | 'peach'
  | 'slate'
  | 'ink'

export type CardRibbon = 'sky' | 'butter' | 'coral' | 'sage' | 'ink'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  hoverable?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
  tone?: CardTone
  ribbon?: CardRibbon
}

const TONE_CLASSES: Record<CardTone, string> = {
  default: 'bg-paper crest-hairline',
  cream: 'bg-cream crest-hairline',
  field: 'bg-field',
  sky: 'bg-crest-sky text-ink-900',
  butter: 'bg-crest-butter text-ink-900',
  sage: 'bg-crest-sage text-ink-900',
  coral: 'bg-crest-coral text-ink-900',
  blush: 'bg-pastel-blush text-ink-900',
  lavender: 'bg-pastel-lavender text-ink-900',
  peach: 'bg-pastel-peach text-ink-900',
  slate: 'crest-sheet-slate text-cream',
  ink: 'crest-sheet-ink text-cream',
}

const RIBBON_CLASSES: Record<CardRibbon, string> = {
  sky: 'text-crest-sky',
  butter: 'text-crest-butter',
  coral: 'text-crest-coral',
  sage: 'text-crest-sage',
  ink: 'text-ink-900',
}

export function Card({
  children,
  hoverable = false,
  padding = 'md',
  tone = 'default',
  ribbon,
  className = '',
  ...props
}: CardProps) {
  const paddingClasses = {
    none: '',
    sm: 'p-5',
    md: 'p-6 sm:p-7',
    lg: 'p-7 sm:p-9',
  }

  return (
    <div
      className={`
        relative rounded-[26px]
        ${TONE_CLASSES[tone]}
        ${paddingClasses[padding]}
        ${hoverable ? 'transition-all duration-200 hover:shadow-md hover:-translate-y-0.5' : ''}
        ${className}
      `}
      {...props}
    >
      {ribbon && (
        <svg
          viewBox="0 0 24 32"
          fill="currentColor"
          aria-hidden="true"
          className={`w-6 h-8 absolute top-0 right-6 pointer-events-none ${RIBBON_CLASSES[ribbon]}`}
        >
          <path d="M0 0h24v32l-12-8.5L0 32V0z" />
        </svg>
      )}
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
    <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-divider">
      <div>
        {eyebrow && (
          <span className="crest-label block mb-1.5">
            {eyebrow}
          </span>
        )}
        <h3 className="font-display text-xl sm:text-2xl font-black text-ink-900 leading-tight">
          {title}
        </h3>
        {subtitle && (
          <p className="text-[15px] text-ink-500 mt-1">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
