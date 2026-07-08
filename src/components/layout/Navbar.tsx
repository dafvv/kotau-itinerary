import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTheme } from '@/hooks/useTheme'
import { useIsMobile } from '@/hooks/useMediaQuery'
import { useAuth } from '@/features/auth/useAuth'

export function Navbar() {
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()
  const isMobile = useIsMobile()
  const { isAuthenticated, logout, profile } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => setMenuOpen(false), [location.pathname])
  useEffect(() => setDropdownOpen(false), [location.pathname])

  // Click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false)
      }
    }
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [dropdownOpen])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)

  return (
    <>
      {!isMobile && (
        <header className="absolute top-0 left-0 right-0 z-[--z-sticky] flex justify-between p-4 sm:p-6 pointer-events-none">
          {/* Top-Left Navbar */}
          <nav
            className="pointer-events-auto flex items-center gap-1 px-2 py-2 rounded-full bg-surface-card/80 backdrop-blur-xl border border-border shadow-sm transition-all duration-500"
            aria-label="Navigasi utama"
          >
            <Link
              to="/"
              className="mr-2 flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-surface-secondary transition-colors duration-200"
              aria-label="KotaU — Beranda"
            >
              <KotaULogo />
            </Link>

            {NAV_LINKS.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`
                  flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium
                  transition-all duration-200 cursor-pointer
                  ${isActive(to)
                    ? 'bg-brand-blue text-white shadow-[0_2px_12px_rgba(0,85,192,0.3)]'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface-secondary'
                  }
                `}
                aria-current={isActive(to) ? 'page' : undefined}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            ))}
          </nav>

          {/* Top-Right Tools */}
          <div className="pointer-events-auto flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="flex items-center justify-center w-11 h-11 rounded-full bg-surface-card/80 backdrop-blur-xl border border-border text-text-secondary hover:text-text-primary hover:bg-surface-secondary transition-all duration-200 cursor-pointer shadow-sm"
              aria-label={theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
            >
              {theme === 'dark' ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
            </button>

            {isAuthenticated ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center justify-center w-11 h-11 rounded-full bg-surface-card/80 backdrop-blur-xl border border-border text-text-primary hover:bg-surface-secondary transition-all duration-200 cursor-pointer shadow-sm overflow-hidden p-0.5"
                  aria-expanded={dropdownOpen}
                >
                  <div className="w-full h-full rounded-full bg-brand-blue/10 text-brand-blue flex items-center justify-center font-bold font-display uppercase">
                    {profile?.username?.charAt(0) || 'U'}
                  </div>
                </button>
                
                {/* Google-like Dropdown Menu */}
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-surface-card border border-border rounded-2xl shadow-xl overflow-hidden animate-fade-up origin-top-right">
                    <div className="p-4 border-b border-border/50 bg-surface-secondary/50">
                      <p className="font-bold text-text-primary text-sm">{profile?.full_name || 'Traveler'}</p>
                      <p className="text-xs text-text-secondary truncate mt-0.5">{profile?.username || 'traveler'}@kotau.id</p>
                    </div>
                    <div className="p-2 space-y-1">
                      <button className="w-full text-left flex items-center gap-3 px-3 py-2 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-surface-secondary rounded-lg transition-colors cursor-pointer">
                        <UserIcon className="w-4 h-4" /> Profil
                      </button>
                      <button className="w-full text-left flex items-center gap-3 px-3 py-2 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-surface-secondary rounded-lg transition-colors cursor-pointer">
                        <SettingsIcon className="w-4 h-4" /> Pengaturan
                      </button>
                    </div>
                    <div className="p-2 border-t border-border/50">
                      <button 
                        onClick={() => logout()}
                        className="w-full text-left flex items-center gap-3 px-3 py-2 text-sm font-bold text-brand-red hover:bg-brand-red/10 rounded-lg transition-colors cursor-pointer"
                      >
                        <LogoutIcon className="w-4 h-4" /> Keluar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth"
                className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-brand-blue text-white hover:bg-brand-blue/90 transition-all duration-300 active:scale-[0.97] cursor-pointer shadow-sm"
              >
                Masuk
              </Link>
            )}
          </div>
        </header>
      )}

      {/* Mobile implementation matches the old behavior for simplicity in App mode */}
      {isMobile && (
        <header
          className="fixed top-0 left-0 right-0 z-[--z-sticky] flex items-center justify-between px-4 py-3 bg-surface-card/95 backdrop-blur-xl border-b border-border shadow-sm transition-all duration-300"
        >
          <Link to="/" className="flex items-center" aria-label="KotaU — Beranda">
            <KotaULogo />
          </Link>

          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="relative flex items-center justify-center w-10 h-10 rounded-full bg-surface/50 border border-border text-text-primary cursor-pointer"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
          >
            <span className="relative flex flex-col gap-[5px] w-4">
              <span
                className={`block h-0.5 w-full bg-current rounded-full origin-center transition-all duration-300
                  ${menuOpen ? 'rotate-45 translate-y-[7px]' : ''}`}
              />
              <span
                className={`block h-0.5 w-full bg-current rounded-full transition-all duration-200
                  ${menuOpen ? 'opacity-0 scale-x-0' : ''}`}
              />
              <span
                className={`block h-0.5 w-full bg-current rounded-full origin-center transition-all duration-300
                  ${menuOpen ? '-rotate-45 -translate-y-[7px]' : ''}`}
              />
            </span>
          </button>
        </header>
      )}

      {isMobile && menuOpen && (
        <div
          className="fixed inset-0 z-[--z-overlay] bg-surface-card/95 backdrop-blur-3xl flex flex-col items-center justify-center gap-2"
          role="dialog"
          aria-modal="true"
        >
          {NAV_LINKS.map(({ to, label, icon: Icon }, i) => (
            <Link
              key={to}
              to={to}
              className={`
                flex items-center gap-4 px-8 py-4 rounded-2xl text-2xl font-display font-bold
                transition-all duration-300 cursor-pointer w-full max-w-xs
                ${isActive(to)
                  ? 'text-brand-blue'
                  : 'text-text-primary hover:text-brand-blue'
                }
                animate-fade-up
              `}
              style={{ transitionDelay: `${i * 60}ms` }}
              onClick={() => setMenuOpen(false)}
            >
              <Icon className="h-6 w-6" aria-hidden="true" />
              {label}
            </Link>
          ))}

          <div className="mt-8 flex gap-3 flex-wrap justify-center px-4">
            <button
              onClick={toggleTheme}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-border text-text-secondary text-sm font-medium cursor-pointer hover:border-brand-blue hover:text-brand-blue transition-colors duration-200"
            >
              {theme === 'dark' ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
              {theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
            </button>
            {isAuthenticated ? (
               <button
                 onClick={() => { logout(); setMenuOpen(false); }}
                 className="px-5 py-2.5 rounded-full bg-brand-red text-white text-sm font-semibold hover:bg-brand-red/90 transition-colors duration-200 cursor-pointer"
               >
                 Keluar
               </button>
            ) : (
              <Link
                to="/auth"
                className="px-5 py-2.5 rounded-full bg-brand-blue text-white text-sm font-semibold hover:bg-brand-blue/90 transition-colors duration-200 cursor-pointer"
                onClick={() => setMenuOpen(false)}
              >
                Masuk
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  )
}

interface IconProps { className?: string }

function KotaULogo() {
  return (
    <span className="font-display font-black text-lg tracking-tight">
      <span className="text-brand-blue">Kota</span>
      <span className="text-brand-red">U</span>
    </span>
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

function SunIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </svg>
  )
}

function MoonIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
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

function SettingsIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
    </svg>
  )
}

function LogoutIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )
}

const NAV_LINKS = [
  { to: '/explore', label: 'Jelajahi', icon: CompassIcon },
  { to: '/itinerary', label: 'Itinerary', icon: CalendarIcon },
  { to: '/listing', label: 'Listing', icon: StoreIcon },
]
