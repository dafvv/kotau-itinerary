/**
 * KotaU Motion Constants
 *
 * Shared easing curves and spring presets for Framer Motion animations.
 * Curves must be typed as tuples (`[n,n,n,n]`) for TS compatibility.
 */

export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1]

export const EASE_IN: [number, number, number, number] = [0.4, 0, 1, 1]

export const EASE_CREST: [number, number, number, number] = [0.2, 0.8, 0.2, 1]

/** Duration presets (seconds) */
export const DUR = {
  fast:    0.18,
  normal:  0.28,
  medium:  0.36,
  slow:    0.5,
} as const

/** Soft spring presets for playful, cushioned UI motion */
export const SPRING_SOFT = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 30,
  mass: 0.8,
}

export const SPRING_SHEET = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 38,
  mass: 0.9,
}
