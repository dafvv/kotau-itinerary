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

        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            aria-describedby={ariaDescribedBy}
            aria-invalid={error ? 'true' : consumerInvalid}
            className={`
              w-full h-12 appearance-none rounded-[16px] bg-paper crest-hairline pl-4 pr-10
              text-base text-ink-900 transition-all duration-150 outline-none cursor-pointer
              disabled:cursor-not-allowed disabled:opacity-50
              ${
                error
                  ? 'ring-2 ring-error bg-pastel-blush/35'
                  : 'hover:bg-white focus:ring-2 focus:ring-primary-600 focus:bg-white'
              }
              ${className}
            `}
            {...props}
          >
            {children}
          </select>
          <ChevronDown
            size={16}
            strokeWidth={2}
            aria-hidden="true"
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-500"
          />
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

Select.displayName = 'Select'
