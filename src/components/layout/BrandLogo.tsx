interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  showWordmark?: boolean
  className?: string
}

interface KotaUCrestMarkProps {
  className?: string
}

export function KotaUCrestMark({ className = 'w-[38px] h-[38px]' }: KotaUCrestMarkProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`.trim()}
    >
      <rect width="40" height="40" rx="10.5" fill="#172238" />
      {/* Back ribbon: Sky */}
      <path
        d="M7.5 26.2L20 20.5L32.5 26.2V31.5L20 25.8L7.5 31.5V26.2Z"
        fill="#62A9D8"
        stroke="#62A9D8"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Middle ribbon: Coral */}
      <path
        d="M7.5 19.6L20 13.9L32.5 19.6V24.9L20 19.2L7.5 24.9V19.6Z"
        fill="#E9604B"
        stroke="#E9604B"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Front top banner: Butter with compass-peak notch */}
      <path
        d="M7.5 13L20 7.5L32.5 13V18.3L23 14L20 16.8L17 14L7.5 18.3V13Z"
        fill="#F2C14E"
        stroke="#F2C14E"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const SIZE_MAP = {
  sm: {
    mark: 'w-8 h-8',
    wordmark: 'text-xl',
    gap: 'gap-2.5',
  },
  md: {
    mark: 'w-[38px] h-[38px]',
    wordmark: 'text-[24px]',
    gap: 'gap-3',
  },
  lg: {
    mark: 'w-12 h-12',
    wordmark: 'text-[30px]',
    gap: 'gap-3.5',
  },
  xl: {
    mark: 'w-28 h-28 sm:w-36 sm:h-36',
    wordmark: 'text-4xl',
    gap: 'gap-4',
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
      <KotaUCrestMark className={`${styles.mark} group-hover:scale-[1.03] transition-transform duration-200`} />
      {showWordmark && (
        <span
          className={`font-display round-display font-black tracking-[-0.015em] text-ink-900 leading-none ${styles.wordmark}`}
        >
          KotaU
        </span>
      )}
    </span>
  )
}
