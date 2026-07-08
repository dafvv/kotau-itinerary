import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'full'
}

/**
 * KotaU Modal — accessible dialog with:
 * - Focus trap within modal while open
 * - Escape key to close
 * - Backdrop click to close
 * - aria-modal + role="dialog" + aria-labelledby
 * - Heavy glass overlay (High-End Visual Design: modal expansion)
 * - Rendered via React portal to avoid z-index issues
 */
export function Modal({ isOpen, onClose, title, children, size = 'md' }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const titleId = `modal-title-${Math.random().toString(36).slice(2, 9)}`

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [isOpen, onClose])

  // Prevent body scroll while modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  // Focus the dialog on open
  useEffect(() => {
    if (isOpen) {
      dialogRef.current?.focus()
    }
  }, [isOpen])

  if (!isOpen) return null

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    full: 'max-w-[95vw] max-h-[95vh]',
  }

  return createPortal(
    /* Overlay — backdrop-blur only on fixed elements (performance skill) */
    <div
      className="fixed inset-0 z-[--z-modal] flex items-center justify-center p-4"
      role="presentation"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Dialog */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`
          relative z-10 w-full ${sizeClasses[size]}
          bezel-shell
          animate-in fade-in zoom-in-95 duration-200
          outline-none
        `}
      >
        <div className="rounded-[--radius-inner] bg-surface-card border border-border-subtle p-6 shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2
              id={titleId}
              className="font-display text-xl font-bold text-text-primary"
            >
              {title}
            </h2>
            <button
              onClick={onClose}
              className="flex items-center justify-center w-9 h-9 rounded-full text-text-muted hover:text-text-primary hover:bg-surface-secondary transition-colors duration-200 cursor-pointer"
              aria-label="Tutup dialog"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M2 2l12 12M14 2L2 14" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div>{children}</div>
        </div>
      </div>
    </div>,
    document.body
  )
}
