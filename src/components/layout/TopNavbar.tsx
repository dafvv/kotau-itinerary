import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  BookOpen,
  Building2,
  LogOut,
  Map,
  Plus,
  Route,
  Settings,
  Store,
  User,
  Users,
} from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import { BrandLogo } from './BrandLogo'

const NAV_TABS = [
  { to: '/explore', label: 'Eksplorasi', icon: Map },
  { to: '/trips', label: 'Rencana', icon: Route },
  { to: '/feed', label: 'Komunitas', icon: Users },
  { to: '/guides', label: 'Panduan', icon: BookOpen },
] as const

interface TopNavbarProps {
  compact?: boolean
}

export function TopNavbar({ compact = false }: TopNavbarProps) {
  const { isAuthenticated, profile, user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    window.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      window.removeEventListener('keydown', handleEsc)
    }
  }, [menuOpen])

  const displayName =
    profile?.full_name ||
    profile?.username ||
    user?.email?.split('@')[0] ||
    'Akun Saya'
  const username = profile?.username || user?.email?.split('@')[0] || ''

  const handleLogout = async () => {
    setMenuOpen(false)
    await logout()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur-sm shrink-0">
      <div
        className={`max-w-[1280px] mx-auto px-4 sm:px-8 flex items-center justify-between gap-4 sm:gap-6 ${
          compact ? 'h-16' : 'h-[68px] sm:h-[84px]'
        }`}
      >
        {/* Left: Brand Emblem */}
        <Link to="/" className="group inline-flex items-center shrink-0">
          <BrandLogo size="md" />
        </Link>

        {/* Center/Right: 4 Primary Tabs (Desktop) — borderless, no pill tray */}
        <nav
          className="hidden md:flex items-center gap-6 lg:gap-7"
          aria-label="Navigasi Utama"
        >
          {NAV_TABS.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `text-[16px] font-semibold transition-colors ${
                  isActive
                    ? 'text-primary-600'
                    : 'text-ink-900 hover:text-primary-600'
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>

        {/* Right: Primary CTA + User Menu / Masuk */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <Link
            to={isAuthenticated ? '/trips' : '/auth?redirect=/trips'}
            className="inline-flex items-center justify-center gap-2 h-10 sm:h-11 px-4 sm:px-[22px] rounded-[14px] sm:rounded-[16px] bg-primary-600 hover:bg-primary-700 active:translate-y-[1px] text-white text-[15px] sm:text-[16px] font-display round-display font-extrabold leading-none transition-all"
          >
            <Plus size={16} strokeWidth={2.5} aria-hidden="true" />
            <span className="sm:hidden">Buat</span>
            <span className="hidden sm:inline">Buat Itinerary</span>
          </Link>

          {isAuthenticated ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-crest-sky text-ink-900 font-display round-display font-black text-base flex items-center justify-center overflow-hidden ring-2 ring-paper shadow-xs hover:ring-primary-600 transition-all cursor-pointer"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label="Menu akun"
              >
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  displayName.charAt(0).toUpperCase()
                )}
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  aria-label="Menu akun pengguna"
                  className="absolute right-0 mt-2.5 w-64 rounded-[26px] bg-paper crest-hairline shadow-lg overflow-hidden z-50 animate-fade-in"
                >
                  <div className="px-4 py-3.5 bg-field">
                    <p className="text-sm font-display round-display font-bold text-ink-900 truncate">
                      {displayName}
                    </p>
                    {username && (
                      <p className="text-xs text-ink-500 truncate">@{username}</p>
                    )}
                  </div>

                  <div className="p-2 space-y-1">
                    {username && (
                      <Link
                        to={`/profile/${username}`}
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-[14px] text-[15px] font-semibold text-ink-700 hover:bg-field hover:text-ink-900 transition-colors"
                      >
                        <User size={16} strokeWidth={1.75} aria-hidden="true" />
                        <span>Profil Saya</span>
                      </Link>
                    )}

                    <Link
                      to="/account"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-[14px] text-[15px] font-semibold text-ink-700 hover:bg-field hover:text-ink-900 transition-colors"
                    >
                      <Settings size={16} strokeWidth={1.75} aria-hidden="true" />
                      <span>Pengaturan Akun</span>
                    </Link>

                    {profile?.category === 'lc' && (
                      <Link
                        to="/dashboard-lc"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-[14px] text-[15px] font-semibold bg-pastel-sage hover:bg-pastel-sage-border text-pastel-sage-ink transition-colors"
                      >
                        <Store size={16} strokeWidth={1.75} aria-hidden="true" />
                        <span>Dashboard Mitra</span>
                      </Link>
                    )}

                    {profile?.category === 'lg' && (
                      <Link
                        to="/dashboard-lg"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-[14px] text-[15px] font-semibold bg-pastel-lavender hover:bg-pastel-lavender-border text-pastel-lavender-ink transition-colors"
                      >
                        <Building2 size={16} strokeWidth={1.75} aria-hidden="true" />
                        <span>Dashboard Pemda</span>
                      </Link>
                    )}

                    <div className="my-1 border-t border-divider" role="separator" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-[14px] text-[15px] font-semibold text-error hover:bg-pastel-blush hover:text-pastel-blush-ink transition-colors cursor-pointer text-left"
                    >
                      <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
                      <span>Keluar</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/auth"
              className="inline-flex items-center justify-center h-10 sm:h-11 px-4 rounded-[14px] sm:rounded-[16px] bg-field hover:bg-surface-hover text-ink-900 text-[15px] font-display round-display font-extrabold transition-colors"
            >
              Masuk
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
