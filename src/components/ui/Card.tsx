import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  /** Applies the Double-Bezel (Doppelrand) nested architecture */
  bezel?: boolean
  /** Adds hover lift effect */
  hoverable?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

/**
 * KotaU Card — implements the Double-Bezel (Doppelrand) nested architecture
 * from the High-End Visual Design skill:
 *   Outer shell: subtle bg + hairline border + padding
 *   Inner core: actual content + inset highlight shadow
 *
 * Use `bezel={false}` for simple flat cards.
 */
export function Card({
  children,
  bezel = true,
  hoverable = false,
  padding = 'md',
  className = '',
  ...props
}: CardProps) {
  const paddingClasses = {
    none: '',
    sm: 'p-3',
    md: 'p-5',
    lg: 'p-8',
  }

  if (!bezel) {
    return (
      <div
        className={`
          rounded-[--radius-card] bg-surface-card border border-border
          ${paddingClasses[padding]}
          ${hoverable ? 'cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_32px_oklch(0_0_0/0.1)]' : ''}
          ${className}
        `}
        {...props}
      >
        {children}
      </div>
    )
  }

  return (
    /* Outer Bezel Shell */
    <div
      className={`
        bezel-shell
        ${hoverable
          ? 'cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_40px_oklch(0_0_0/0.12)]'
          : ''
        }
        ${className}
      `}
      {...props}
    >
      {/* Inner Core — with inset highlight for depth */}
      <div
        className={`
          rounded-[--radius-inner] bg-surface-card
          shadow-[inset_0_1px_1px_oklch(1_0_0/0.12)]
          border border-border-subtle
          ${paddingClasses[padding]}
        `}
      >
        {children}
      </div>
    </div>
  )
}

/** Convenience: Card header with eyebrow tag + heading pattern */
interface CardHeaderProps {
  eyebrow?: string
  title: string
  subtitle?: string
  action?: ReactNode
}

export function CardHeader({ eyebrow, title, subtitle, action }: CardHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4 mb-4">
      <div>
        {eyebrow && (
          <span className="inline-block rounded-full bg-brand-blue/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-blue mb-2">
            {eyebrow}
          </span>
        )}
        <h3 className="font-display text-lg font-bold text-text-primary">{title}</h3>
        {subtitle && (
          <p className="text-sm text-text-secondary mt-0.5">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
