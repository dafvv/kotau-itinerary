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

export function TopNavbar() {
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
    <header className="sticky top-0 z-40 h-16 bg-surface/85 backdrop-blur-md border-b border-ink-200/70 shrink-0">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sm:gap-4">
        {/* Left: Brand Emblem */}
        <Link to="/" className="group inline-flex items-center shrink-0">
          <BrandLogo size="md" />
        </Link>

        {/* Center: 4 Primary Tabs (Desktop) */}
        <nav
          className="hidden md:flex items-center bg-surface-subtle/90 border border-ink-200/75 rounded-full p-1 gap-0.5"
          aria-label="Navigasi Utama"
        >
          {NAV_TABS.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `font-ui-round rounded-full px-4 py-1.5 text-sm transition-all ${
                  isActive
                    ? 'bg-surface-card text-ink-900 shadow-xs font-semibold'
                    : 'text-ink-600 hover:text-ink-900 hover:bg-surface-card/60 font-medium'
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>

        {/* Right: Primary CTA + User Menu / Masuk */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <Link
            to={isAuthenticated ? '/trips' : '/auth?redirect=/trips'}
            className="inline-flex items-center gap-1.5 h-9 sm:h-10 px-3.5 sm:px-4 rounded-full bg-primary-600 hover:bg-primary-700 text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors font-ui-round"
          >
            <Plus size={15} strokeWidth={2.25} aria-hidden="true" />
            <span className="sm:hidden">Buat</span>
            <span className="hidden sm:inline">Buat Itinerary</span>
          </Link>

          {isAuthenticated ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full ring-2 ring-surface-card border border-ink-200 hover:border-primary-300 bg-pastel-sky text-pastel-sky-ink flex items-center justify-center text-sm font-semibold overflow-hidden transition-colors cursor-pointer"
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
                  className="absolute right-0 mt-2.5 w-64 rounded-3xl bg-surface-card border border-ink-200/90 shadow-float overflow-hidden z-50 animate-fade-in"
                >
                  <div className="px-4 py-3.5 bg-pastel-sky/45 border-b border-ink-200/60">
                    <p className="text-sm font-semibold text-ink-900 truncate">
                      {displayName}
                    </p>
                    {username && (
                      <p className="text-xs text-ink-500 truncate">@{username}</p>
                    )}
                  </div>

                  <div className="p-2 space-y-1 text-sm">
                    {username && (
                      <Link
                        to={`/profile/${username}`}
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-2xl text-ink-700 hover:bg-surface-subtle hover:text-ink-900 transition-colors"
                      >
                        <User size={16} strokeWidth={1.75} aria-hidden="true" />
                        <span>Profil Saya</span>
                      </Link>
                    )}

                    <Link
                      to="/account"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-2xl text-ink-700 hover:bg-surface-subtle hover:text-ink-900 transition-colors"
                    >
                      <Settings size={16} strokeWidth={1.75} aria-hidden="true" />
                      <span>Pengaturan Akun</span>
                    </Link>

                    {profile?.category === 'lc' && (
                      <Link
                        to="/dashboard-lc"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-pastel-sage/75 hover:bg-pastel-sage border border-pastel-sage-border/70 text-pastel-sage-ink transition-colors font-medium"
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
                        className="flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-pastel-lavender/75 hover:bg-pastel-lavender border border-pastel-lavender-border/70 text-pastel-lavender-ink transition-colors font-medium"
                      >
                        <Building2 size={16} strokeWidth={1.75} aria-hidden="true" />
                        <span>Dashboard Pemda</span>
                      </Link>
                    )}

                    <div className="my-1 border-t border-ink-200/70" role="separator" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-2xl text-error hover:bg-pastel-blush hover:text-pastel-blush-ink transition-colors cursor-pointer text-left font-medium"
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
              className="inline-flex items-center justify-center h-9 sm:h-10 px-4 rounded-full bg-surface-card hover:bg-surface-subtle text-ink-900 border border-ink-200 text-xs sm:text-sm font-semibold font-ui-round shadow-xs transition-colors"
            >
              Masuk
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
