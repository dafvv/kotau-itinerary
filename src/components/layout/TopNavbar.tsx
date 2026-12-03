import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  BookOpen,
  Building2,
  Compass,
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
    <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur-md border-b border-stone-200 shrink-0">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Left: Wordmark */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <span className="w-8 h-8 rounded-xl bg-primary-600 text-white flex items-center justify-center shadow-xs">
            <Compass size={18} strokeWidth={1.75} />
          </span>
          <span className="font-display font-semibold text-xl tracking-tight text-stone-900">
            KotaU
          </span>
        </Link>

        {/* Center: 4 Primary Tabs (Desktop) */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Navigasi Utama">
          {NAV_TABS.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-full text-sm transition-colors ${
                  isActive
                    ? 'text-primary-700 bg-primary-50 font-semibold'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100 font-medium'
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>

        {/* Right: Primary CTA + User Menu / Masuk */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to={isAuthenticated ? '/trips' : '/auth?redirect=/trips'}
            className="inline-flex items-center gap-1.5 h-9 sm:h-10 px-3.5 sm:px-4 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors"
          >
            <Plus size={15} strokeWidth={2} />
            <span>Buat Itinerary</span>
          </Link>

          {isAuthenticated ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-stone-300 bg-primary-50 text-primary-800 flex items-center justify-center text-sm font-semibold overflow-hidden hover:border-primary-400 transition-colors cursor-pointer"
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
                <div className="absolute right-0 mt-2 w-60 bg-white border border-stone-200 rounded-2xl shadow-md overflow-hidden z-50 animate-fade-in">
                  <div className="px-4 py-3 bg-surface-subtle border-b border-stone-200">
                    <p className="text-sm font-semibold text-stone-900 truncate">
                      {displayName}
                    </p>
                    {username && (
                      <p className="text-xs text-stone-500 truncate">@{username}</p>
                    )}
                  </div>

                  <div className="p-1.5 space-y-0.5 text-sm">
                    {username && (
                      <Link
                        to={`/profile/${username}`}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-stone-700 hover:bg-stone-100 hover:text-stone-900 transition-colors"
                      >
                        <User size={16} strokeWidth={1.75} />
                        <span>Profil Saya</span>
                      </Link>
                    )}

                    <Link
                      to="/account"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-stone-700 hover:bg-stone-100 hover:text-stone-900 transition-colors"
                    >
                      <Settings size={16} strokeWidth={1.75} />
                      <span>Pengaturan Akun</span>
                    </Link>

                    {profile?.category === 'lc' && (
                      <Link
                        to="/dashboard-lc"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-primary-700 bg-primary-50/60 hover:bg-primary-50 transition-colors font-medium"
                      >
                        <Store size={16} strokeWidth={1.75} />
                        <span>Dashboard Mitra</span>
                      </Link>
                    )}

                    {profile?.category === 'lg' && (
                      <Link
                        to="/dashboard-lg"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-primary-700 bg-primary-50/60 hover:bg-primary-50 transition-colors font-medium"
                      >
                        <Building2 size={16} strokeWidth={1.75} />
                        <span>Dashboard Pemda</span>
                      </Link>
                    )}

                    <div className="my-1 border-t border-stone-200" />

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-error hover:bg-error-bg transition-colors cursor-pointer text-left"
                    >
                      <LogOut size={16} strokeWidth={1.75} />
                      <span>Keluar</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/auth"
              className="inline-flex items-center justify-center h-9 sm:h-10 px-3.5 sm:px-4 rounded-xl bg-white hover:bg-stone-100 text-stone-900 border border-stone-300 text-xs sm:text-sm font-semibold shadow-xs transition-colors"
            >
              Masuk
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
