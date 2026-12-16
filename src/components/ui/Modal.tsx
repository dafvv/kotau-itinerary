import { useEffect, useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

interface ModalProps {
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

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] pointer-events-auto flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
    >
      <div
        className={`relative w-full ${maxWidthClass} bg-white rounded-2xl border border-stone-200 shadow-lg p-6 max-h-[90dvh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        {(title || description) && (
          <div className="flex items-start justify-between gap-4 pb-4 mb-4 border-b border-stone-200">
            <div>
              {title && (
                <h2 id={titleId} className="text-lg font-semibold text-stone-900">
                  {title}
                </h2>
              )}
              {description && (
                <p className="text-xs text-stone-500 mt-1">{description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors cursor-pointer shrink-0"
              aria-label="Tutup"
            >
              <X size={18} strokeWidth={1.75} />
            </button>
          </div>
        )}

        {!title && !description && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors cursor-pointer"
            aria-label="Tutup"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        )}

        {children}
      </div>
    </div>,
    document.body
  )
}
