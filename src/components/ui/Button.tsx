import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Loader2 } from 'lucide-react'

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'accent'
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
    'inline-flex items-center justify-center gap-2 font-sans font-semibold ' +
    'cursor-pointer select-none transition-all duration-150 ' +
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600/30 focus-visible:ring-offset-2 ' +
    'disabled:opacity-50 disabled:pointer-events-none ' +
    (pill ? 'rounded-full' : 'rounded-xl')

  const sizes: Record<ButtonSize, string> = {
    sm: 'h-9 px-3.5 text-xs',
    md: 'h-10 px-4 text-sm',
    lg: 'h-11 px-5 text-sm',
  }

  const variants: Record<ButtonVariant, string> = {
    primary: 'bg-primary-600 hover:bg-primary-700 active:bg-primary-800 text-white shadow-xs',
    secondary: 'bg-primary-50 hover:bg-primary-100 text-primary-900 border border-primary-200',
    accent: 'bg-accent-500 hover:bg-accent-600 active:bg-accent-700 text-white shadow-xs',
    outline: 'bg-white hover:bg-stone-100 text-stone-900 border border-stone-300 shadow-xs',
    ghost: 'bg-transparent hover:bg-stone-100 text-stone-700',
    destructive: 'bg-error hover:opacity-90 text-white shadow-xs',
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
