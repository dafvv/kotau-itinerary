type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'outline'

interface BadgeProps {
  children: string
  variant?: BadgeVariant
  dot?: boolean
  className?: string
}

/**
 * KotaU Badge — pill-shaped micro-label following the eyebrow tag pattern
 * from the High-End Visual Design skill.
 */
export function Badge({
  children,
  variant = 'default',
  dot = false,
  className = '',
}: BadgeProps) {
  const variants: Record<BadgeVariant, string> = {
    default:
      'bg-surface-secondary text-text-secondary border border-border',
    primary:
      'bg-kotau-blue/10 text-kotau-blue border border-kotau-blue/20',
    success:
      'bg-green-500/10 text-green-700 border border-green-500/20 dark:text-green-400',
    warning:
      'bg-amber-500/10 text-amber-700 border border-amber-500/20 dark:text-amber-400',
    danger:
      'bg-red-500/10 text-red-700 border border-red-500/20 dark:text-red-400',
    outline:
      'bg-transparent text-text-secondary border border-border',
  }

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        rounded-full px-2.5 py-0.5
        text-[11px] font-semibold uppercase tracking-[0.08em]
        ${variants[variant]}
        ${className}
      `}
    >
      {dot && (
        <span
          className="inline-block h-1.5 w-1.5 rounded-full bg-current"
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  )
}
