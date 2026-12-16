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
  default: 'bg-surface-subtle text-ink-800',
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
}

export function Badge({
  variant = 'default',
  children,
  className = '',
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border-0 px-2.5 py-0.5 text-xs font-medium font-ui-round ${BADGE_VARIANTS[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  )
}
