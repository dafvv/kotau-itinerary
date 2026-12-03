import React from 'react'

export const DEFAULT_IMAGE_FALLBACK =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'%3E%3Crect width='100%25' height='100%25' fill='%23F3F1EC'/%3E%3Cg transform='translate(400, 210)' text-anchor='middle'%3E%3Cpath fill='%230F6B5B' opacity='0.28' d='M-28 24 L-4 -14 L14 10 L26 -4 L44 24 Z'/%3E%3Ccircle cx='-24' cy='-22' r='8' fill='%23C85A32' opacity='0.32'/%3E%3Ctext y='56' fill='%23787268' font-family='system-ui, sans-serif' font-size='15' font-weight='600' letter-spacing='1'%3EKotaU%3C/text%3E%3C/g%3E%3C/svg%3E"

export function handleImageError(e: React.SyntheticEvent<HTMLImageElement, Event>) {
  const target = e.currentTarget
  target.onerror = null
  target.src = DEFAULT_IMAGE_FALLBACK
}
