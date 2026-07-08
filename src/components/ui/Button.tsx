import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  children: ReactNode
}

/**
 * KotaU Button — implements High-End Visual Design skill patterns:
 * - Pill shape with generous padding
 * - Button-in-Button trailing icon architecture
 * - Spring cubic-bezier motion on hover/active
 * - Scale-down on active (physical press feel)
 * - Disabled state during async operations (ui-ux-pro-max: loading-buttons rule)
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
    'inline-flex items-center justify-center gap-2 font-display font-semibold ' +
    'rounded-full cursor-pointer select-none ' +
    'transition-all duration-300 ' +
    'focus-visible:outline-2 focus-visible:outline-offset-3 ' +
    'active:scale-[0.97] '

  const sizes: Record<ButtonSize, string> = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-sm',
    lg: 'px-8 py-4 text-base',
  }

  const variants: Record<ButtonVariant, string> = {
    primary:
      'bg-kotau-blue text-white shadow-[0_4px_24px_oklch(0.40_0.19_258/0.3)] ' +
      'hover:bg-kotau-blue-light hover:shadow-[0_8px_32px_oklch(0.40_0.19_258/0.4)] ' +
      'focus-visible:outline-kotau-blue disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none',
    secondary:
      'bg-surface-secondary text-text-primary border border-border ' +
      'hover:border-kotau-blue hover:text-kotau-blue ' +
      'focus-visible:outline-kotau-blue disabled:opacity-50 disabled:cursor-not-allowed',
    ghost:
      'bg-transparent text-text-secondary hover:bg-surface-secondary hover:text-text-primary ' +
      'focus-visible:outline-kotau-blue disabled:opacity-50 disabled:cursor-not-allowed',
    outline:
      'bg-transparent border-2 border-kotau-blue text-kotau-blue ' +
      'hover:bg-kotau-blue hover:text-white ' +
      'focus-visible:outline-kotau-blue disabled:opacity-50 disabled:cursor-not-allowed',
    danger:
      'bg-red-600 text-white hover:bg-red-700 ' +
      'shadow-[0_4px_24px_theme(colors.red.600/30%)] ' +
      'focus-visible:outline-red-600 disabled:opacity-50 disabled:cursor-not-allowed',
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
          className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      ) : leftIcon ? (
        <span className="inline-flex" aria-hidden="true">{leftIcon}</span>
      ) : null}

      <span>{children}</span>

      {/* Button-in-Button trailing icon — High-End Visual Design skill */}
      {rightIcon && !isLoading && (
        <span
          className="ml-1 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/5 dark:bg-white/10 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-px"
          aria-hidden="true"
        >
          {rightIcon}
        </span>
      )}
    </button>
  )
}
