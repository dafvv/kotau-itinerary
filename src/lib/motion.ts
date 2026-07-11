/**
 * KotaU Motion Constants
 *
 * Shared easing curves for Framer Motion animations.
 * Must be typed as tuples (`[n,n,n,n]`) for TS compatibility.
 */

/** Snappy expo-out — the brand's primary easing signature */
export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1]

/** Standard ease-in for exits / overlay out */
export const EASE_IN: [number, number, number, number] = [0.4, 0, 1, 1]

/** Duration presets (seconds) */
export const DUR = {
  fast:    0.18,
  normal:  0.28,
  medium:  0.36,
  slow:    0.5,
} as const
