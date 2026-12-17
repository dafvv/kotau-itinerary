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
  pill: _pill = false,
  isLoading = false,
  leftIcon,
  rightIcon,
  children,
  className = '',
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  void _pill
  const isDisabled = disabled || isLoading

  const base =
    'inline-flex items-center justify-center gap-2.5 font-display font-extrabold leading-none whitespace-nowrap ' +
    'cursor-pointer select-none transition-all duration-150 active:translate-y-[1px] ' +
    'focus-visible:outline-[3px] focus-visible:outline-primary-600 focus-visible:outline-offset-[3px] ' +
    'disabled:opacity-50 disabled:pointer-events-none'

  const sizes: Record<ButtonSize, string> = {
    sm: 'h-10 px-4.5 text-sm rounded-[14px]',
    md: 'h-11 px-5.5 text-[15px] rounded-[16px]',
    lg: 'h-14 px-7.5 text-[18px] rounded-[18px]',
  }

  const variants: Record<ButtonVariant, string> = {
    primary: 'bg-primary-600 hover:bg-primary-700 active:bg-primary-800 text-white',
    secondary:
      'bg-white hover:bg-primary-50 active:bg-primary-100 text-primary-600 hover:text-primary-700 ' +
      'shadow-[inset_0_0_0_2px_var(--color-primary-600)] hover:shadow-[inset_0_0_0_2px_var(--color-primary-700)]',
    accent: 'bg-crest-coral hover:bg-crest-coral-lo text-ink-900',
    ink: 'bg-ink-900 hover:bg-crest-slate text-cream',
    pastel: 'bg-field hover:bg-surface-hover text-ink-900',
    outline: 'bg-paper hover:bg-field text-ink-900 crest-hairline',
    ghost: 'bg-transparent hover:bg-field text-ink-700 hover:text-ink-900',
    destructive: 'bg-error hover:opacity-92 text-white',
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
