import type { ButtonHTMLAttributes, ReactNode } from 'react'

export type ButtonVariant = 'primary' | 'cta' | 'secondary' | 'outline' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  children: ReactNode
}

/**
 * Bauhaus Design System Button
 * - 0px border-radius globally
 * - Three core variants: Primary (primary-700), CTA (accent-500 + shadow-hard-sm), Secondary (2px neutral-900 border)
 * - 40px desktop min height / 48px mobile touch target
 */
export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || isLoading

  const base =
    'inline-flex items-center justify-center gap-2 font-display font-bold ' +
    'rounded-none cursor-pointer select-none ' +
    'transition-colors duration-150 ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bauhaus-blue ' +
    'disabled:opacity-50 disabled:cursor-not-allowed '

  const sizes: Record<ButtonSize, string> = {
    sm: 'h-[32px] px-3.5 text-xs',
    md: 'h-[40px] px-5 text-[13px]',
    lg: 'h-[48px] px-7 text-sm',
  }

  const variants: Record<ButtonVariant, string> = {
    primary: 'bg-bauhaus-red text-white border-2 border-neutral-900 shadow-hard hover:bg-bauhaus-red/90 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
    cta: 'bg-bauhaus-yellow text-neutral-900 uppercase tracking-wider border-2 border-neutral-900 shadow-hard hover:bg-bauhaus-yellow/90 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
    secondary: 'bg-bauhaus-blue text-white border-2 border-neutral-900 shadow-hard hover:bg-bauhaus-blue/90 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
    outline: 'bg-white text-neutral-900 border-2 border-neutral-900 shadow-hard hover:bg-neutral-100 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
    ghost: 'bg-transparent text-neutral-900 border-none hover:bg-neutral-200',
    danger: 'bg-bauhaus-red text-white border-2 border-neutral-900 shadow-hard hover:bg-bauhaus-red/90 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
  }

  return (
    <button
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      disabled={isDisabled}
      aria-busy={isLoading}
      {...props}
    >
      {isLoading ? (
        <span
          className="inline-block h-3.5 w-3.5 animate-spin border-2 border-current border-t-transparent rounded-none"
          aria-hidden="true"
        />
      ) : leftIcon ? (
        <span className="inline-flex shrink-0" aria-hidden="true">{leftIcon}</span>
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
