import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => {
      if (el.getAttribute('aria-hidden') === 'true') return false
      const style = window.getComputedStyle(el)
      return style.display !== 'none' && style.visibility !== 'hidden'
    }
  )
}

export interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  description?: string
  maxWidthClass?: string
  children: ReactNode
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  maxWidthClass = 'max-w-md',
  children,
}: ModalProps) {
  const titleId = useId()
  const descriptionId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!isOpen) return

    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const frameId = requestAnimationFrame(() => {
      const panel = panelRef.current
      if (!panel) return
      if (panel.contains(document.activeElement)) return
      const focusable = getFocusableElements(panel)
      if (focusable.length > 0) {
        focusable[0].focus()
      } else {
        panel.focus()
      }
    })

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onCloseRef.current()
        return
      }

      if (e.key !== 'Tab') return
      const panel = panelRef.current
      if (!panel) return

      const focusable = getFocusableElements(panel)
      if (focusable.length === 0) {
        e.preventDefault()
        panel.focus()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement

      if (e.shiftKey) {
        if (active === first || !panel.contains(active)) {
          e.preventDefault()
          last.focus()
        }
      } else if (active === last || !panel.contains(active)) {
        e.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      if (previousFocus && previousFocus.isConnected) {
        previousFocus.focus()
      }
    }
  }, [isOpen])

  if (!isOpen) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] pointer-events-auto flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ink-950/35 backdrop-blur-[3px] animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descriptionId : undefined}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`relative w-full ${maxWidthClass} bg-paper rounded-t-[32px] sm:rounded-[32px] shadow-lg crest-hairline p-6 sm:p-8 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pb-8 max-h-[90dvh] overflow-y-auto outline-none`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="sm:hidden w-10 h-1 rounded-full bg-ink-200 mx-auto mb-3"
          aria-hidden="true"
        />

        {(title || description) && (
          <div className="flex items-start justify-between gap-4 pb-5 mb-6 border-b border-divider">
            <div>
              {title && (
                <h2
                  id={titleId}
                  className="font-display text-2xl font-black text-ink-900 tracking-[-0.012em]"
                >
                  {title}
                </h2>
              )}
              {description && (
                <p id={descriptionId} className="text-[15px] text-ink-600 mt-1.5">
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-[14px] flex items-center justify-center bg-field hover:bg-surface-hover text-ink-700 hover:text-ink-900 transition-colors cursor-pointer shrink-0 focus-visible:outline-[3px] focus-visible:outline-primary-600 focus-visible:outline-offset-[3px]"
              aria-label="Tutup"
            >
              <X size={18} strokeWidth={2} />
            </button>
          </div>
        )}

        {!title && !description && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 w-10 h-10 rounded-[14px] flex items-center justify-center bg-field hover:bg-surface-hover text-ink-700 hover:text-ink-900 transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:outline-primary-600 focus-visible:outline-offset-[3px]"
            aria-label="Tutup"
          >
            <X size={18} strokeWidth={2} />
          </button>
        )}

        {children}
      </div>
    </div>,
    document.body
  )
}
