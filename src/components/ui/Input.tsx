import type { InputHTMLAttributes, ReactNode } from 'react'
import { forwardRef, useId } from 'react'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  leftAddon?: ReactNode
  rightAddon?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      leftAddon,
      rightAddon,
      className = '',
      id,
      'aria-describedby': consumerDescribedBy,
      'aria-invalid': consumerInvalid,
      ...props
    },
    ref
  ) => {
    const autoId = useId()
    const inputId = id ?? autoId
    const errorId = `${inputId}-error`
    const hintId = `${inputId}-hint`

    const ariaDescribedBy =
      [consumerDescribedBy, error ? errorId : null, hint && !error ? hintId : null]
        .filter(Boolean)
        .join(' ') || undefined

    return (
      <div className="flex flex-col w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-medium font-ui-round text-ink-700 mb-1.5 block"
          >
            {label}
            {props.required && (
              <span className="ml-1 text-error" aria-hidden="true">
                *
              </span>
            )}
          </label>
        )}

        <div
          className={`
            flex items-center h-11 rounded-2xl bg-surface-card border-2 transition-all duration-150
            ${
              error
                ? 'border-error focus-within:border-error focus-within:ring-4 focus-within:ring-error/15'
                : 'border-ink-200 hover:border-ink-300 focus-within:border-primary-600 focus-within:ring-4 focus-within:ring-primary-500/12'
            }
          `}
        >
          {leftAddon && (
            <span className="pl-3.5 text-ink-400 shrink-0 select-none">{leftAddon}</span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-describedby={ariaDescribedBy}
            aria-invalid={error ? 'true' : consumerInvalid}
            className={`
              flex-1 min-w-0 bg-transparent px-3.5 py-2 text-sm text-ink-900
              placeholder:text-ink-400 outline-none
              disabled:cursor-not-allowed disabled:opacity-50
              ${leftAddon ? 'pl-2' : ''}
              ${rightAddon ? 'pr-2' : ''}
              ${className}
            `}
            {...props}
          />
          {rightAddon && (
            <span className="pr-3.5 text-ink-400 shrink-0">{rightAddon}</span>
          )}
        </div>

        {error && (
          <p id={errorId} className="text-xs text-error mt-1.5" role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={hintId} className="text-xs text-ink-500 mt-1.5">
            {hint}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
