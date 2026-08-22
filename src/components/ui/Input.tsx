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

    const ariaDescribedBy = [
      error ? errorId : null,
      hint ? hintId : null,
    ]
      .filter(Boolean)
      .join(' ') || undefined

    return (
      <div className="flex flex-col gap-1 w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="text-[11px] font-bold uppercase tracking-[0.08em] text-neutral-900"
          >
            {label}
            {props.required && (
              <span className="ml-1 text-bauhaus-red" aria-hidden="true">*</span>
            )}
          </label>
        )}

        <div
          className={`
            flex items-center bg-white transition-colors duration-150 rounded-none h-[40px]
            ${error
              ? 'border-2 border-bauhaus-red'
              : 'border-2 border-neutral-200 focus-within:border-2 focus-within:border-bauhaus-blue'
            }
          `}
        >
          {leftAddon && (
            <span className="pl-3 text-neutral-500 shrink-0 select-none">{leftAddon}</span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-describedby={ariaDescribedBy}
            aria-invalid={error ? 'true' : undefined}
            className={`
              flex-1 bg-transparent px-3 py-2 text-xs font-normal text-neutral-900
              placeholder:text-neutral-400
              outline-none
              disabled:cursor-not-allowed disabled:opacity-50
              ${leftAddon ? 'pl-2' : ''}
              ${rightAddon ? 'pr-2' : ''}
              ${className}
            `}
            {...props}
          />
          {rightAddon && (
            <span className="pr-3 text-neutral-500 shrink-0">{rightAddon}</span>
          )}
        </div>

        {error && (
          <p id={errorId} className="text-[11px] font-bold text-bauhaus-red mt-0.5" role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={hintId} className="text-[11px] text-neutral-500 mt-0.5">
            {hint}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
