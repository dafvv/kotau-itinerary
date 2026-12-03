import type { InputHTMLAttributes, ReactNode } from 'react'
import { forwardRef, useId } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  leftAddon?: ReactNode
  rightAddon?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftAddon, rightAddon, className = '', id, ...props }, ref) => {
    const autoId = useId()
    const inputId = id ?? autoId
    const errorId = `${inputId}-error`
    const hintId = `${inputId}-hint`

    const ariaDescribedBy =
      [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(' ') || undefined

    return (
      <div className="flex flex-col w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-medium text-stone-700 mb-1.5 block"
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
            flex items-center h-10 rounded-xl bg-white border transition-all duration-150
            ${
              error
                ? 'border-error focus-within:border-error focus-within:ring-2 focus-within:ring-error/15'
                : 'border-stone-300 focus-within:border-primary-600 focus-within:ring-2 focus-within:ring-primary-600/15'
            }
          `}
        >
          {leftAddon && (
            <span className="pl-3.5 text-stone-400 shrink-0 select-none">{leftAddon}</span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-describedby={ariaDescribedBy}
            aria-invalid={error ? 'true' : undefined}
            className={`
              flex-1 bg-transparent px-3.5 py-2 text-sm text-stone-900
              placeholder:text-stone-400 outline-none
              disabled:cursor-not-allowed disabled:opacity-50
              ${leftAddon ? 'pl-2' : ''}
              ${rightAddon ? 'pr-2' : ''}
              ${className}
            `}
            {...props}
          />
          {rightAddon && (
            <span className="pr-3.5 text-stone-400 shrink-0">{rightAddon}</span>
          )}
        </div>

        {error && (
          <p id={errorId} className="text-xs text-error mt-1.5" role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={hintId} className="text-xs text-stone-500 mt-1.5">
            {hint}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
