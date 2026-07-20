import React from 'react'

export const DEFAULT_IMAGE_FALLBACK = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' stop-color='%231e293b'/%3E%3Cstop offset='100%25' stop-color='%230f172a'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23g)'/%3E%3Cg transform='translate(400, 210)' text-anchor='middle'%3E%3Cpath fill='%2338bdf8' opacity='0.4' d='M-24 -10 L24 -10 L0 -45 Z M-40 25 L40 25 L0 -25 Z'/%3E%3Ctext y='55' fill='%2394a3b8' font-family='system-ui, sans-serif' font-size='18' font-weight='bold' letter-spacing='2'%3EKotaU%3C/text%3E%3C/g%3E%3C/svg%3E"

export function handleImageError(e: React.SyntheticEvent<HTMLImageElement, Event>) {
  const target = e.currentTarget
  target.onerror = null
  target.src = DEFAULT_IMAGE_FALLBACK
}
