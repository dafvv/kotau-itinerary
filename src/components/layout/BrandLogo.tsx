import { Compass } from 'lucide-react'

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg'
  showWordmark?: boolean
  className?: string
}

const SIZE_MAP = {
  sm: {
    box: 'w-7 h-7 rounded-xl',
    icon: 15,
    wordmark: 'text-lg',
    gap: 'gap-2',
  },
  md: {
    box: 'w-9 h-9 rounded-2xl',
    icon: 19,
    wordmark: 'text-xl',
    gap: 'gap-2.5',
  },
  lg: {
    box: 'w-11 h-11 rounded-2xl',
    icon: 22,
    wordmark: 'text-2xl',
    gap: 'gap-3',
  },
} as const

export function BrandLogo({
  size = 'md',
  showWordmark = true,
  className = '',
}: BrandLogoProps) {
  const styles = SIZE_MAP[size]

  return (
    <span className={`inline-flex items-center ${styles.gap} ${className}`.trim()}>
      <span
        className={`${styles.box} bg-pastel-sky bg-gradient-to-br from-pastel-sky to-primary-100/70 border border-pastel-sky-border text-primary-600 shadow-xs flex items-center justify-center shrink-0`}
      >
        <Compass
          size={styles.icon}
          strokeWidth={2}
          aria-hidden="true"
          className="group-hover:rotate-12 transition-transform duration-300"
        />
      </span>
      {showWordmark && (
        <span
          className={`font-display font-bold tracking-tight text-ink-900 ${styles.wordmark}`}
        >
          KotaU
        </span>
      )}
    </span>
  )
}
