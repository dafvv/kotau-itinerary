import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import { ToastContext, type ToastApi, type ToastItem, type ToastVariant } from './toastContext'

const TOAST_DURATION_MS = 4000

const VARIANT_STYLES: Record<ToastVariant, string> = {
  success: 'bg-pastel-sage text-pastel-sage-ink border-pastel-sage-border',
  error: 'bg-pastel-blush text-pastel-blush-ink border-pastel-blush-border',
  warning: 'bg-pastel-butter text-pastel-butter-ink border-pastel-butter-border',
  info: 'bg-pastel-sky text-pastel-sky-ink border-pastel-sky-border',
}

const VARIANT_ICONS: Record<ToastVariant, typeof Info> = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map())

  const dismiss = useCallback((id: string) => {
    const timer = timersRef.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timersRef.current.delete(id)
    }
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const push = useCallback(
    (variant: ToastVariant, message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
      setToasts((prev) => [...prev.slice(-3), { id, variant, message }])
      const timer = setTimeout(() => dismiss(id), TOAST_DURATION_MS)
      timersRef.current.set(id, timer)
    },
    [dismiss]
  )

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((timer) => clearTimeout(timer))
      timers.clear()
    }
  }, [])

  const toast: ToastApi = useMemo(
    () => ({
      success: (message: string) => push('success', message),
      error: (message: string) => push('error', message),
      info: (message: string) => push('info', message),
      warning: (message: string) => push('warning', message),
    }),
    [push]
  )

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss])

  return (
    <ToastContext.Provider value={value}>
      {children}

      {/* Toast stack: top-center on mobile with safe-area offset, bottom-right on desktop */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed z-[1100] pointer-events-none top-[calc(1rem+env(safe-area-inset-top))] left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-sm md:top-auto md:left-auto md:translate-x-0 md:bottom-6 md:right-6 flex flex-col gap-2"
      >
        {toasts.map((item) => {
          const Icon = VARIANT_ICONS[item.variant]
          return (
            <div
              key={item.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium font-ui-round shadow-float animate-fade-in ${VARIANT_STYLES[item.variant]}`}
            >
              <Icon size={18} strokeWidth={1.9} className="shrink-0 mt-0.5" aria-hidden="true" />
              <p className="flex-1 leading-snug">{item.message}</p>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="shrink-0 w-6 h-6 -mr-1 -mt-0.5 rounded-full flex items-center justify-center opacity-70 hover:opacity-100 hover:bg-ink-900/5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30"
                aria-label="Tutup notifikasi"
              >
                <X size={15} strokeWidth={1.9} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
