import type { ButtonHTMLAttributes, ReactNode } from 'react'

export type FilterChipTone = 'primary' | 'ink' | 'sky' | 'sage' | 'butter' | 'blush'

export interface FilterChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean
  icon?: ReactNode
  count?: number
  tone?: FilterChipTone
  children: ReactNode
}

const ACTIVE_TONES: Record<FilterChipTone, string> = {
  primary: 'bg-primary-600 border-primary-600 text-white shadow-xs',
  ink: 'bg-ink-900 border-ink-900 text-white shadow-xs',
  sky: 'bg-pastel-sky border-pastel-sky-border text-pastel-sky-ink shadow-xs',
  sage: 'bg-pastel-sage border-pastel-sage-border text-pastel-sage-ink shadow-xs',
  butter: 'bg-pastel-butter border-pastel-butter-border text-pastel-butter-ink shadow-xs',
  blush: 'bg-pastel-blush border-pastel-blush-border text-pastel-blush-ink shadow-xs',
}

const ACTIVE_COUNT_TONES: Record<FilterChipTone, string> = {
  primary: 'bg-white/20 text-white',
  ink: 'bg-white/15 text-white',
  sky: 'bg-white/75 text-pastel-sky-ink',
  sage: 'bg-white/75 text-pastel-sage-ink',
  butter: 'bg-white/75 text-pastel-butter-ink',
  blush: 'bg-white/75 text-pastel-blush-ink',
}

export function FilterChip({
  active = false,
  icon,
  count,
  tone = 'ink',
  children,
  className = '',
  type = 'button',
  ...props
}: FilterChipProps) {
  return (
    <button
      type={type}
      aria-pressed={active}
      className={`
        inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5
        text-xs font-medium font-ui-round select-none cursor-pointer
        transition-all duration-150 active:scale-[0.98]
        focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-500/20
        disabled:opacity-50 disabled:pointer-events-none
        ${
          active
            ? ACTIVE_TONES[tone]
            : 'bg-surface-card border-ink-200/80 text-ink-700 hover:bg-surface-subtle hover:border-ink-300 hover:text-ink-900 shadow-xs'
        }
        ${className}
      `}
      {...props}
    >
      {icon && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {icon}
        </span>
      )}
      <span>{children}</span>
      {typeof count === 'number' && (
        <span
          className={`inline-flex items-center justify-center rounded-full px-1.5 py-0.25 text-[11px] font-semibold leading-none ${
            active ? ACTIVE_COUNT_TONES[tone] : 'bg-surface-subtle text-ink-600'
          }`}
        >
          {count}
        </span>
      )}
    </button>
  )
}
