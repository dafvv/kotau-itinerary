import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { EASE_OUT } from '@/lib/motion'
import { useTheme } from '@/hooks/useTheme'
import { useIsMobile } from '@/hooks/useMediaQuery'
import { useAuth } from '@/features/auth/useAuth'
import kotauLogo from '@/assets/logo/kotauLogo.webp'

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

  const isAccountPage = location.pathname === '/account'
 
  if (isAccountPage) return null

  return (
    <>
      {!isMobile && (
        <header className="absolute top-0 left-0 right-0 z-40 flex justify-between p-4 sm:p-6 pointer-events-none">
          {}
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

          {}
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
                
                {}
                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      key="profile-dropdown"
                      initial={{ opacity: 0, scale: 0.92, y: -8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.94, y: -4 }}
                      transition={{ duration: 0.2, ease: EASE_OUT }}
                      style={{ transformOrigin: 'top right' }}
                      className="absolute right-0 mt-2 w-64 bg-surface-card border border-border rounded-2xl shadow-xl overflow-hidden origin-top-right"
                    >
                      <div className="p-4 border-b border-border/50 bg-surface-secondary/50">
                        <p className="font-bold text-text-primary text-sm">{profile?.full_name || 'Traveler'}</p>
                        <p className="text-xs text-text-secondary truncate mt-0.5">{profile?.username || 'traveler'}@kotau.id</p>
                      </div>
                      <div className="p-2 space-y-1">
                        <Link to="/account" onClick={() => setDropdownOpen(false)} className="w-full text-left flex items-center gap-3 px-3 py-2 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-surface-secondary rounded-lg transition-colors cursor-pointer"><UserIcon className="w-4 h-4" /> Akun</Link>
                        {profile?.category === 'lc' && (
                          <Link to="/dashboard-lc" onClick={() => setDropdownOpen(false)} className="w-full text-left flex items-center gap-3 px-3 py-2 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-surface-secondary rounded-lg transition-colors cursor-pointer">
                            <StoreIcon className="w-4 h-4" /> 
                            Dashboard Mitra
                          </Link>
                        )}
                        {profile?.category === 'lg' && (
                          <Link to="/dashboard-lg" onClick={() => setDropdownOpen(false)} className="w-full text-left flex items-center gap-3 px-3 py-2 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-surface-secondary rounded-lg transition-colors cursor-pointer">
                            <GovernmentIcon className="w-4 h-4" /> 
                            Dashboard Pemda
                          </Link>
                        )}
                      </div>
                      <div className="p-2 border-t border-border/50">
                        <button 
                          onClick={() => logout()}
                          className="w-full text-left flex items-center gap-3 px-3 py-2 text-sm font-bold text-brand-red hover:bg-brand-red/10 rounded-lg transition-colors cursor-pointer"
                        >
                          <LogoutIcon className="w-4 h-4" /> Keluar
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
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

      {}
      {isMobile && (
        <nav className="fixed bottom-0 left-0 right-0 z-40 bg-surface-card/95 backdrop-blur-xl border-t border-border shadow-[0_-4px_24px_rgba(0,0,0,0.05)] px-6 py-3 flex justify-between items-center pb-safe-area">
          {NAV_LINKS.slice(0, 4).map(({ to, label, icon: Icon }) => {
            const active = isActive(to)
            return (
              <Link
                key={to}
                to={to}
                className={`flex flex-col items-center gap-1 min-w-[64px] transition-colors ${active ? 'text-brand-blue' : 'text-text-secondary hover:text-text-primary'}`}
              >
                <div className={`flex items-center justify-center w-10 h-8 rounded-xl transition-colors ${active ? 'bg-brand-blue/10' : ''}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold tracking-wide">{label}</span>
              </Link>
            )
          })}
          {}
          <Link
            to={isAuthenticated ? "/account" : "/auth"}
            className={`flex flex-col items-center gap-1 min-w-[64px] transition-colors ${isActive('/account') ? 'text-brand-blue' : 'text-text-secondary hover:text-text-primary'}`}
          >
            <div className={`flex items-center justify-center w-10 h-8 rounded-xl transition-colors ${isActive('/account') ? 'bg-brand-blue/10' : ''}`}>
              {isAuthenticated && profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="Account" className="w-6 h-6 rounded-full" />
              ) : (
                <UserIcon className="w-6 h-6" />
              )}
            </div>
            <span className="text-[10px] font-bold tracking-wide">Akun</span>
          </Link>
        </nav>
      )}

      {isMobile && (
        <header
          className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-3 bg-surface-card/95 backdrop-blur-xl border-b border-border shadow-sm transition-all duration-300"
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
          className="fixed inset-0 z-50 bg-surface-card/95 backdrop-blur-3xl flex flex-col items-center justify-center gap-2"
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
    <img src={kotauLogo} alt="KotaU Logo" className="h-9 w-auto" />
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

function StoreIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  )
}

function GovernmentIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 21h18M3 10h18M5 10v11M19 10v11M9 10v11M15 10v11M4 10l8-6 8 6M12 10v11" />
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

function ArticleIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  )
}

const NAV_LINKS = [
  { to: '/explore', label: 'Jelajahi', icon: CompassIcon },
  { to: '/itinerary', label: 'Itinerary', icon: CalendarIcon },
  { to: '/articles', label: 'Artikel', icon: ArticleIcon },
]
