import { createContext } from 'react'

export type ToastVariant = 'success' | 'error' | 'info' | 'warning'

export interface ToastItem {
  id: string
  message: string
  variant: ToastVariant
}

export interface ToastApi {
  success: (message: string) => void
  error: (message: string) => void
  info: (message: string) => void
  warning: (message: string) => void
}

export interface ToastContextValue {
  toast: ToastApi
  dismiss: (id: string) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)
