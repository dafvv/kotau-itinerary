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
            className="text-sm font-extrabold font-display text-ink-900 mb-2 block"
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
            flex items-center h-12 rounded-[16px] bg-paper crest-hairline transition-all duration-150
            ${
              error
                ? 'ring-2 ring-error bg-pastel-blush/35'
                : 'hover:bg-white focus-within:ring-2 focus-within:ring-primary-600 focus-within:bg-white'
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
              flex-1 min-w-0 bg-transparent px-4 py-2.5 text-base text-ink-900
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
          <p id={errorId} className="text-[13px] font-semibold text-error mt-1.5" role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={hintId} className="text-[13px] text-ink-500 mt-1.5">
            {hint}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
