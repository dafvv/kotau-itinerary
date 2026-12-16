import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Loader2 } from 'lucide-react'

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'ink'
  | 'pastel'
  | 'outline'
  | 'ghost'
  | 'destructive'

export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  pill?: boolean
  isLoading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  children: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  pill = false,
  isLoading = false,
  leftIcon,
  rightIcon,
  children,
  className = '',
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  const isDisabled = disabled || isLoading

  const base =
    'inline-flex items-center justify-center gap-2 font-sans font-ui-round font-semibold ' +
    'cursor-pointer select-none transition-all duration-150 active:scale-[0.98] ' +
    'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-500/20 ' +
    'disabled:opacity-50 disabled:pointer-events-none ' +
    (pill ? 'rounded-full' : 'rounded-2xl')

  const sizes: Record<ButtonSize, string> = {
    sm: 'h-9 px-3.5 text-xs',
    md: 'h-10 px-4.5 text-sm',
    lg: 'h-11.5 px-6 text-sm',
  }

  const variants: Record<ButtonVariant, string> = {
    primary: 'bg-primary-600 hover:bg-primary-700 active:bg-primary-800 text-white shadow-sm',
    secondary: 'bg-pastel-sky hover:bg-primary-100 text-pastel-sky-ink border border-pastel-sky-border',
    accent: 'bg-accent-500 hover:bg-accent-600 active:bg-accent-700 text-white shadow-sm',
    ink: 'bg-ink-900 hover:bg-ink-800 text-white shadow-sm',
    pastel: 'bg-surface-subtle hover:bg-surface-hover text-ink-900 border border-ink-200/80',
    outline: 'bg-surface-card hover:bg-surface-subtle text-ink-900 border border-ink-200 shadow-xs',
    ghost: 'bg-transparent hover:bg-surface-subtle text-ink-700 hover:text-ink-900',
    destructive: 'bg-error hover:opacity-92 text-white shadow-sm',
  }

  return (
    <button
      type={type}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      disabled={isDisabled}
      aria-busy={isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : leftIcon ? (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {leftIcon}
        </span>
      ) : null}

      <span>{children}</span>

      {rightIcon && !isLoading && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {rightIcon}
        </span>
      )}
    </button>
  )
}
