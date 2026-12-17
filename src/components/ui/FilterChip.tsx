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
  primary: 'bg-primary-600 text-white',
  ink: 'bg-ink-900 text-cream',
  sky: 'bg-crest-sky text-ink-900',
  sage: 'bg-crest-sage text-ink-900',
  butter: 'bg-crest-butter text-ink-900',
  blush: 'bg-crest-coral text-ink-900',
}

const ACTIVE_COUNT_TONES: Record<FilterChipTone, string> = {
  primary: 'bg-white/20 text-white',
  ink: 'bg-white/20 text-cream',
  sky: 'bg-ink-900/12 text-ink-900',
  sage: 'bg-ink-900/12 text-ink-900',
  butter: 'bg-ink-900/12 text-ink-900',
  blush: 'bg-ink-900/12 text-ink-900',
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
        inline-flex items-center gap-1.5 h-10 px-4 rounded-[14px]
        text-sm font-extrabold font-display leading-none select-none cursor-pointer
        transition-all duration-150 active:translate-y-[1px]
        focus-visible:outline-[3px] focus-visible:outline-primary-600 focus-visible:outline-offset-[3px]
        disabled:opacity-50 disabled:pointer-events-none
        ${
          active
            ? ACTIVE_TONES[tone]
            : 'bg-paper text-ink-800 crest-hairline hover:bg-field hover:text-ink-900'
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
          className={`inline-flex items-center justify-center rounded-[8px] px-1.5 py-0.5 text-xs font-extrabold leading-none ${
            active ? ACTIVE_COUNT_TONES[tone] : 'bg-field text-ink-700'
          }`}
        >
          {count}
        </span>
      )}
    </button>
  )
}
