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

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  children: ReactNode
}

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  default: 'bg-surface-subtle text-ink-700 border-ink-200/80',
  primary: 'bg-pastel-sky text-pastel-sky-ink border-pastel-sky-border',
  accent: 'bg-accent-50 text-accent-700 border-accent-200',
  success: 'bg-pastel-sage text-pastel-sage-ink border-pastel-sage-border',
  warning: 'bg-pastel-butter text-pastel-butter-ink border-pastel-butter-border',
  error: 'bg-pastel-blush text-pastel-blush-ink border-pastel-blush-border',
  info: 'bg-pastel-sky text-pastel-sky-ink border-pastel-sky-border',
  sky: 'bg-pastel-sky text-pastel-sky-ink border-pastel-sky-border',
  butter: 'bg-pastel-butter text-pastel-butter-ink border-pastel-butter-border',
  sage: 'bg-pastel-sage text-pastel-sage-ink border-pastel-sage-border',
  blush: 'bg-pastel-blush text-pastel-blush-ink border-pastel-blush-border',
  lavender: 'bg-pastel-lavender text-pastel-lavender-ink border-pastel-lavender-border',
  peach: 'bg-pastel-peach text-pastel-peach-ink border-pastel-peach-border',
}

export function Badge({
  variant = 'default',
  children,
  className = '',
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium font-ui-round ${BADGE_VARIANTS[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  )
}
