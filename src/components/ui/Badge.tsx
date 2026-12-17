import type { HTMLAttributes, ReactNode } from 'react'

export type BadgeVariant =
  | 'default'
  | 'primary'
  | 'accent'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'sky'
  | 'butter'
  | 'sage'
  | 'blush'
  | 'lavender'
  | 'peach'
  | 'coral'
  | 'slate'
  | 'ink'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  children: ReactNode
}

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  default: 'bg-field text-ink-800',
  primary: 'bg-pastel-sky text-pastel-sky-ink',
  accent: 'bg-pastel-blush text-pastel-blush-ink',
  success: 'bg-pastel-sage text-pastel-sage-ink',
  warning: 'bg-pastel-butter text-pastel-butter-ink',
  error: 'bg-pastel-blush text-pastel-blush-ink',
  info: 'bg-pastel-sky text-pastel-sky-ink',
  sky: 'bg-pastel-sky text-pastel-sky-ink',
  butter: 'bg-pastel-butter text-pastel-butter-ink',
  sage: 'bg-pastel-sage text-pastel-sage-ink',
  blush: 'bg-pastel-blush text-pastel-blush-ink',
  lavender: 'bg-pastel-lavender text-pastel-lavender-ink',
  peach: 'bg-pastel-peach text-pastel-peach-ink',
  coral: 'bg-crest-coral text-ink-900',
  slate: 'bg-crest-slate text-cream',
  ink: 'bg-ink-900 text-cream',
}

export function Badge({
  variant = 'default',
  children,
  className = '',
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[10px] px-2.5 py-1 text-[13px] font-extrabold font-display leading-tight tracking-[-0.01em] ${BADGE_VARIANTS[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  )
}
