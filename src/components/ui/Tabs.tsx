import { useRef, type KeyboardEvent, type ReactNode } from 'react'

export interface TabOption<T extends string = string> {
  id: T
  label: string
  icon?: ReactNode
  badge?: string | number
  disabled?: boolean
}

export type TabsVariant = 'pill' | 'segmented' | 'underline'

export interface TabsProps<T extends string = string> {
  tabs: readonly TabOption<T>[]
  value: T
  onChange: (id: T) => void
  ariaLabel: string
  variant?: TabsVariant
  fullWidth?: boolean
  className?: string
}

export function Tabs<T extends string = string>({
  tabs,
  value,
  onChange,
  ariaLabel,
  variant = 'pill',
  fullWidth = false,
  className = '',
}: TabsProps<T>) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([])

  const findNextEnabledIndex = (startIndex: number, step: 1 | -1): number => {
    const len = tabs.length
    for (let offset = 1; offset <= len; offset++) {
      const idx = (startIndex + step * offset + len) % len
      if (!tabs[idx].disabled) return idx
    }
    return startIndex
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let targetIndex: number | null = null

    if (e.key === 'ArrowRight') {
      targetIndex = findNextEnabledIndex(index, 1)
    } else if (e.key === 'ArrowLeft') {
      targetIndex = findNextEnabledIndex(index, -1)
    } else if (e.key === 'Home') {
      targetIndex = tabs.findIndex((t) => !t.disabled)
    } else if (e.key === 'End') {
      for (let i = tabs.length - 1; i >= 0; i--) {
        if (!tabs[i].disabled) {
          targetIndex = i
          break
        }
      }
    }

    if (targetIndex === null || targetIndex < 0) return

    e.preventDefault()
    const targetTab = tabs[targetIndex]
    if (!targetTab || targetTab.disabled) return
    buttonRefs.current[targetIndex]?.focus()
    if (targetTab.id !== value) {
      onChange(targetTab.id)
    }
  }

  const listClasses: Record<TabsVariant, string> = {
    pill: 'inline-flex flex-wrap items-center gap-1.5',
    segmented: 'inline-flex items-center gap-1 p-1 rounded-2xl bg-surface-subtle border border-ink-200/80',
    underline: 'flex items-center gap-5 border-b border-ink-200/80',
  }

  const getTabClasses = (isSelected: boolean, isDisabled?: boolean) => {
    const common =
      'inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-medium font-ui-round ' +
      'transition-all duration-150 select-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-500/20 ' +
      (fullWidth ? 'flex-1 ' : '') +
      (isDisabled ? 'opacity-45 cursor-not-allowed ' : 'cursor-pointer active:scale-[0.98] ')

    if (variant === 'segmented') {
      return (
        common +
        'px-3.5 py-2 rounded-xl ' +
        (isSelected
          ? 'bg-surface-card text-ink-900 shadow-xs'
          : 'text-ink-600 hover:text-ink-900')
      )
    }

    if (variant === 'underline') {
      return (
        common +
        'px-1 pb-2.5 -mb-px border-b-2 rounded-t-lg ' +
        (isSelected
          ? 'text-primary-700 border-primary-600 font-semibold'
          : 'text-ink-500 border-transparent hover:text-ink-900 hover:border-ink-300')
      )
    }

    return (
      common +
      'px-3.5 py-2 rounded-full border ' +
      (isSelected
        ? 'bg-ink-900 border-ink-900 text-white shadow-xs'
        : 'bg-surface-card border-ink-200/80 text-ink-700 hover:bg-surface-subtle hover:text-ink-900')
    )
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`${listClasses[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {tabs.map((tab, index) => {
        const isSelected = tab.id === value
        return (
          <button
            key={tab.id}
            ref={(el) => {
              buttonRefs.current[index] = el
            }}
            type="button"
            role="tab"
            aria-selected={isSelected}
            aria-disabled={tab.disabled || undefined}
            disabled={tab.disabled}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => {
              if (!tab.disabled && tab.id !== value) {
                onChange(tab.id)
              }
            }}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={getTabClasses(isSelected, tab.disabled)}
          >
            {tab.icon && (
              <span className="inline-flex shrink-0" aria-hidden="true">
                {tab.icon}
              </span>
            )}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span
                className={`inline-flex items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none ${
                  isSelected && variant === 'pill'
                    ? 'bg-white/20 text-white'
                    : isSelected && variant === 'underline'
                      ? 'bg-pastel-sky text-pastel-sky-ink'
                      : 'bg-surface-subtle text-ink-600'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
