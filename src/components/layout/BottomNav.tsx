import { Link, useLocation } from 'react-router-dom'



/**
 * KotaU Bottom Navigation — mobile native-app feel (PRD NFR3).
 * Visible only on mobile (< 768px), controlled by CSS visibility.
 *
 * Touch targets: all tabs are >= 44px tall (ui-ux-pro-max: touch-target-size).
 * Active state: KotaU blue with scale and indicator dot.
 */
export function BottomNav() {
  const location = useLocation()

  const isActive = (to: string, exact: boolean) =>
    exact ? location.pathname === to : location.pathname.startsWith(to)

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-[--z-sticky] md:hidden"
      aria-label="Navigasi bawah"
    >
      {/* Safe area glass strip */}
      <div className="bg-surface-card/90 backdrop-blur-xl border-t border-border px-2 pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center justify-around">
          {BOTTOM_NAV_ITEMS.map(({ to, label, icon: Icon, exact }) => {
            const active = isActive(to, exact)
            return (
              <Link
                key={to}
                to={to}
                className={`
                  flex flex-col items-center justify-center gap-1
                  min-h-[56px] min-w-[44px] px-2 py-2 flex-1
                  transition-all duration-200 cursor-pointer
                  ${active ? 'text-kotau-blue' : 'text-text-muted hover:text-text-secondary'}
                `}
                aria-current={active ? 'page' : undefined}
                aria-label={label}
              >
                <div className="relative">
                  <Icon
                    className={`h-5 w-5 transition-transform duration-200 ${active ? 'scale-110' : ''}`}
                    aria-hidden="true"
                  />
                  {/* Active indicator dot */}
                  {active && (
                    <span
                      className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-kotau-blue"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <span className={`text-[10px] font-medium leading-none ${active ? 'font-semibold' : ''}`}>
                  {label}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}

// ─── Inline SVG Icons (Phosphor Light style) ────────────────────
interface IconProps { className?: string }

function HomeIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" />
      <path d="M9 21V12h6v9" />
    </svg>
  )
}

function CompassIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z" />
    </svg>
  )
}

function CalendarIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  )
}

function StoreIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 9.5l1.5-5.5h15l1.5 5.5" />
      <path d="M3 9.5a2.5 2.5 0 005 0 2.5 2.5 0 005 0 2.5 2.5 0 005 0" />
      <path d="M5 21V10.5M19 21V10.5" />
      <rect x="9" y="14" width="6" height="7" rx="1" />
    </svg>
  )
}

function UserIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  )
}

const BOTTOM_NAV_ITEMS = [
  { to: '/', label: 'Beranda', icon: HomeIcon, exact: true },
  { to: '/explore', label: 'Jelajahi', icon: CompassIcon, exact: false },
  { to: '/itinerary', label: 'Itinerary', icon: CalendarIcon, exact: false },
  { to: '/listing', label: 'Listing', icon: StoreIcon, exact: false },
  { to: '/auth', label: 'Akun', icon: UserIcon, exact: false },
]
