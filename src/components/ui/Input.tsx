import type { InputHTMLAttributes, ReactNode } from 'react'
import { forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  leftAddon?: ReactNode
  rightAddon?: ReactNode
}

/**
 * KotaU Input — accessible form field with:
 * - Always-visible <label> element (form-labels — ui-ux-pro-max rule)
 * - Error/hint messaging with aria-describedby
 * - Double-Bezel nested container feel
 * - No innerHTML — all text content via textContent/JSX
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftAddon, rightAddon, className = '', id, ...props }, ref) => {
    const inputId = id ?? `input-${Math.random().toString(36).slice(2, 9)}`
    const errorId = `${inputId}-error`
    const hintId = `${inputId}-hint`

    const ariaDescribedBy = [
      error ? errorId : null,
      hint ? hintId : null,
    ]
      .filter(Boolean)
      .join(' ') || undefined

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-text-primary"
          >
            {label}
            {props.required && (
              <span className="ml-1 text-kotau-red" aria-hidden="true">*</span>
            )}
          </label>
        )}

        {/* Double-Bezel outer shell */}
        <div className="bezel-shell">
          <div
            className={`
              flex items-center gap-2 rounded-[calc(1.5rem-0.375rem)]
              bg-surface-card border transition-all duration-200
              ${error
                ? 'border-red-500 focus-within:ring-2 focus-within:ring-red-500/30'
                : 'border-border focus-within:border-kotau-blue focus-within:ring-2 focus-within:ring-kotau-blue/20'
              }
            `}
          >
            {leftAddon && (
              <span className="pl-4 text-text-muted">{leftAddon}</span>
            )}
            <input
              ref={ref}
              id={inputId}
              aria-describedby={ariaDescribedBy}
              aria-invalid={error ? 'true' : undefined}
              className={`
                flex-1 bg-transparent px-4 py-3 text-sm text-text-primary
                placeholder:text-text-muted
                outline-none
                disabled:cursor-not-allowed disabled:opacity-50
                ${leftAddon ? 'pl-2' : ''}
                ${rightAddon ? 'pr-2' : ''}
                ${className}
              `}
              {...props}
            />
            {rightAddon && (
              <span className="pr-4 text-text-muted">{rightAddon}</span>
            )}
          </div>
        </div>

        {/* Error message — near the input (ui-ux-pro-max: error-feedback rule) */}
        {error && (
          <p id={errorId} className="text-xs text-red-500" role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={hintId} className="text-xs text-text-muted">
            {hint}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
