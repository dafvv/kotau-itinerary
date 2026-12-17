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
    pill: 'inline-flex flex-wrap items-center gap-2',
    segmented: 'inline-flex items-center gap-1 p-1.5 rounded-[18px] bg-field',
    underline: 'flex items-center gap-6 border-b border-hairline',
  }

  const getTabClasses = (isSelected: boolean, isDisabled?: boolean) => {
    const common =
      'inline-flex items-center justify-center gap-2 text-sm sm:text-[15px] font-extrabold font-display ' +
      'transition-all duration-150 select-none focus-visible:outline-[3px] focus-visible:outline-primary-600 focus-visible:outline-offset-[3px] ' +
      (fullWidth ? 'flex-1 ' : '') +
      (isDisabled ? 'opacity-45 cursor-not-allowed ' : 'cursor-pointer active:translate-y-[1px] ')

    if (variant === 'segmented') {
      return (
        common +
        'px-4 py-2.5 rounded-[13px] ' +
        (isSelected
          ? 'bg-paper text-ink-900 shadow-xs'
          : 'text-ink-600 hover:text-ink-900')
      )
    }

    if (variant === 'underline') {
      return (
        common +
        'px-1 pb-3 -mb-px border-b-[3px] ' +
        (isSelected
          ? 'text-primary-600 border-primary-600'
          : 'text-ink-500 border-transparent hover:text-ink-900 hover:border-ink-300')
      )
    }

    return (
      common +
      'px-4 py-2.5 rounded-[14px] ' +
      (isSelected
        ? 'bg-ink-900 text-cream'
        : 'bg-paper text-ink-700 crest-hairline hover:bg-field hover:text-ink-900')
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
                className={`inline-flex items-center justify-center rounded-[8px] px-1.5 py-0.5 text-xs font-extrabold leading-none ${
                  isSelected && variant === 'pill'
                    ? 'bg-white/20 text-cream'
                    : isSelected && variant === 'underline'
                      ? 'bg-pastel-sky text-pastel-sky-ink'
                      : 'bg-field text-ink-700'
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
