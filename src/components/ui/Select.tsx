import type { SelectHTMLAttributes } from 'react'
import { forwardRef, useId } from 'react'
import { ChevronDown } from 'lucide-react'

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  hint?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      error,
      hint,
      className = '',
      id,
      children,
      'aria-describedby': consumerDescribedBy,
      'aria-invalid': consumerInvalid,
      ...props
    },
    ref
  ) => {
    const autoId = useId()
    const selectId = id ?? autoId
    const errorId = `${selectId}-error`
    const hintId = `${selectId}-hint`

    const ariaDescribedBy =
      [consumerDescribedBy, error ? errorId : null, hint && !error ? hintId : null]
        .filter(Boolean)
        .join(' ') || undefined

    return (
      <div className="flex flex-col w-full">
        {label && (
          <label
            htmlFor={selectId}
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

        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            aria-describedby={ariaDescribedBy}
            aria-invalid={error ? 'true' : consumerInvalid}
            className={`
              w-full h-11 appearance-none rounded-2xl bg-surface-card border-2 pl-3.5 pr-10
              text-sm text-ink-900 transition-all duration-150 outline-none cursor-pointer
              disabled:cursor-not-allowed disabled:opacity-50
              ${
                error
                  ? 'border-error focus:border-error focus:ring-4 focus:ring-error/15'
                  : 'border-ink-200 hover:border-ink-300 focus:border-primary-600 focus:ring-4 focus:ring-primary-500/12'
              }
              ${className}
            `}
            {...props}
          >
            {children}
          </select>
          <ChevronDown
            size={16}
            strokeWidth={1.9}
            aria-hidden="true"
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-500"
          />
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

Select.displayName = 'Select'
