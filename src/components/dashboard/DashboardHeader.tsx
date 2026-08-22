import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/features/auth/useAuth'
import { Building2, ChevronDown, Search, Store, User, X } from 'lucide-react'


export type DashboardTab = 'home' | 'panduan' | 'komunitas' | 'akun'

interface DashboardHeaderProps {
  activeTab?: DashboardTab
  onTabChange?: (tab: DashboardTab) => void
  onSearch?: (query: string) => void
}

export function DashboardHeader({
  activeTab = 'home',
  onTabChange,
  onSearch,
}: DashboardHeaderProps) {
  const { profile, isAuthenticated, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)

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

  const handleNav = (tab: DashboardTab, path: string) => {
    if (onTabChange) {
      onTabChange(tab)
    } else {
      navigate(path)
    }
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (onSearch) {
      onSearch(searchQuery)
    } else {
      navigate(`/dashboard?tab=panduan&q=${encodeURIComponent(searchQuery)}`)
    }
  }

  // Derive active tab from location and props
  const tabFromQuery = new URLSearchParams(location.search).get('tab') as DashboardTab | null
  const currentTab = tabFromQuery
    ? tabFromQuery
    : location.pathname.includes('/articles')
    ? 'panduan'
    : location.pathname.includes('/feed')
    ? 'komunitas'
    : location.pathname.includes('/account')
    ? 'akun'
    : activeTab

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b-4 border-neutral-900 h-[76px]">
      <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-8 flex items-center justify-between gap-4">
        {/* Left: Brand Logo + Global Search */}
        <div className="flex items-center gap-6 sm:gap-8 flex-1 max-w-[540px]">
          <Link
            to="/dashboard"
            className="flex items-center gap-1.5 px-3 py-1 bg-bauhaus-blue text-white border-2 border-neutral-900 shadow-hard-sm hover:translate-x-[1px] hover:translate-y-[1px] transition-all"
          >
            <span className="w-2.5 h-2.5 bg-bauhaus-yellow border border-neutral-900" />
            <span className="font-display font-black text-xl tracking-tighter uppercase">
              KotaU
            </span>
          </Link>

          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-[320px] relative hidden sm:block">
            <div className="flex items-center h-[42px] bg-neutral-50 border-2 border-neutral-900 px-3 shadow-hard-sm focus-within:bg-white transition-colors">
              <Search size={16} className="text-neutral-900 mr-2 shrink-0" strokeWidth={2.5} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  onSearch?.(e.target.value)
                }}
                placeholder="Cari kota, rute, atau komunitas..."
                className="w-full bg-transparent text-neutral-900 placeholder:text-neutral-500 text-xs font-bold focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('')
                    onSearch?.('')
                  }}
                  className="text-neutral-700 hover:text-neutral-900 p-0.5 ml-1 cursor-pointer flex items-center justify-center"
                >
                  <X size={14} strokeWidth={2.5} />
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Center: Nav Tabs (Desktop) */}
        <nav className="hidden md:flex items-center gap-2" aria-label="Navigasi Utama">
          <button
            type="button"
            onClick={() => handleNav('home', '/dashboard?tab=home')}
            className={`h-[42px] px-5 text-xs font-black uppercase tracking-wider transition-all cursor-pointer rounded-none border-2 ${
              currentTab === 'home'
                ? 'bg-bauhaus-yellow border-neutral-900 text-neutral-900 shadow-hard-sm'
                : 'bg-transparent text-neutral-800 border-transparent hover:border-neutral-900 hover:bg-neutral-100'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNav('panduan', '/dashboard?tab=panduan')}
            className={`h-[42px] px-5 text-xs font-black uppercase tracking-wider transition-all cursor-pointer rounded-none border-2 ${
              currentTab === 'panduan'
                ? 'bg-bauhaus-yellow border-neutral-900 text-neutral-900 shadow-hard-sm'
                : 'bg-transparent text-neutral-800 border-transparent hover:border-neutral-900 hover:bg-neutral-100'
            }`}
          >
            Panduan Travel
          </button>
          <button
            type="button"
            onClick={() => handleNav('komunitas', '/dashboard?tab=komunitas')}
            className={`h-[42px] px-5 text-xs font-black uppercase tracking-wider transition-all cursor-pointer rounded-none border-2 ${
              currentTab === 'komunitas'
                ? 'bg-bauhaus-yellow border-neutral-900 text-neutral-900 shadow-hard-sm'
                : 'bg-transparent text-neutral-800 border-transparent hover:border-neutral-900 hover:bg-neutral-100'
            }`}
          >
            Komunitas
          </button>
        </nav>

        {/* Right: + Buat Itinerary CTA + User Profile Pill */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">


          {/* User Profile Pill / Menu */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((v) => !v)}
              className="flex items-center justify-between h-[42px] min-w-[76px] px-2.5 bg-neutral-50 border-2 border-neutral-900 shadow-hard-sm hover:bg-neutral-100 transition-colors cursor-pointer rounded-none"
              aria-expanded={dropdownOpen}
            >
              <div className="w-[28px] h-[28px] bg-bauhaus-blue border border-neutral-900 flex items-center justify-center text-[12px] font-black text-white shrink-0 overflow-hidden">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.full_name || 'User'}
                    className="w-full h-full object-cover"
                  />
                ) : profile?.username ? (
                  profile.username.charAt(0).toUpperCase()
                ) : (
                  <User size={16} strokeWidth={2} />
                )}
              </div>
              <ChevronDown size={14} strokeWidth={2.5} className="text-neutral-900 ml-2" />
            </button>

            {/* Dropdown Menu */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white border-4 border-neutral-900 shadow-hard-8 z-50 overflow-hidden animate-in fade-in duration-150 rounded-none">
                <div className="p-3 bg-bauhaus-yellow border-b-2 border-neutral-900">
                  <p className="text-[13px] font-black uppercase text-neutral-900 truncate">
                    {profile?.full_name || 'Budi Pratama'}
                  </p>
                  <p className="text-[11px] font-bold text-neutral-700 truncate">
                    @{profile?.username || 'budipratama'} •{' '}
                    <span className="text-bauhaus-blue font-black uppercase">
                      {profile?.category || 'traveler'}
                    </span>
                  </p>
                </div>

                <div className="p-2 flex flex-col gap-1 text-xs font-bold">
                  <button
                    onClick={() => {
                      setDropdownOpen(false)
                      handleNav('akun', '/dashboard?tab=akun')
                    }}
                    className="w-full text-left px-3 py-2 text-neutral-900 hover:bg-neutral-100 border border-transparent hover:border-neutral-900 transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <User size={16} strokeWidth={2} />
                    <span>Profil & Akun Saya</span>
                  </button>

                  {profile?.category === 'lc' && (
                    <Link
                      to="/dashboard-lc"
                      onClick={() => setDropdownOpen(false)}
                      className="w-full text-left px-3 py-2 text-bauhaus-blue bg-neutral-100 border border-neutral-900 font-bold transition-colors cursor-pointer flex items-center gap-2"
                    >
                      <Store size={16} strokeWidth={2} />
                      <span>Dashboard Mitra Lokal (LC)</span>
                    </Link>
                  )}

                  {profile?.category === 'lg' && (
                    <Link
                      to="/dashboard-lg"
                      onClick={() => setDropdownOpen(false)}
                      className="w-full text-left px-3 py-2 text-bauhaus-red bg-neutral-100 border border-neutral-900 font-bold transition-colors cursor-pointer flex items-center gap-2"
                    >
                      <Building2 size={16} strokeWidth={2} />
                      <span>Dashboard Pemda (LG)</span>
                    </Link>
                  )}

                  <div className="border-t-2 border-neutral-900 my-1" />

                  {isAuthenticated ? (
                    <button
                      onClick={() => {
                        setDropdownOpen(false)
                        logout()
                      }}
                      className="w-full text-left px-3 py-2 text-white bg-bauhaus-red hover:bg-bauhaus-red/90 border border-neutral-900 font-black uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Keluar
                    </button>
                  ) : (
                    <Link
                      to="/auth"
                      onClick={() => setDropdownOpen(false)}
                      className="w-full text-left px-3 py-2 text-white bg-bauhaus-blue hover:bg-bauhaus-blue/90 border border-neutral-900 font-black uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Masuk
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Tab Bar below header */}
      <div className="flex md:hidden border-t-2 border-neutral-900 bg-white overflow-x-auto">
        <button
          type="button"
          onClick={() => handleNav('home', '/dashboard?tab=home')}
          className={`flex-1 py-2.5 text-center text-xs font-black uppercase tracking-wider border-b-4 ${
            currentTab === 'home'
              ? 'border-bauhaus-blue text-bauhaus-blue bg-neutral-100'
              : 'border-transparent text-neutral-600'
          }`}
        >
          Home
        </button>
        <button
          type="button"
          onClick={() => handleNav('panduan', '/dashboard?tab=panduan')}
          className={`flex-1 py-2.5 text-center text-xs font-black uppercase tracking-wider border-b-4 ${
            currentTab === 'panduan'
              ? 'border-bauhaus-blue text-bauhaus-blue bg-neutral-100'
              : 'border-transparent text-neutral-600'
          }`}
        >
          Panduan
        </button>
        <button
          type="button"
          onClick={() => handleNav('komunitas', '/dashboard?tab=komunitas')}
          className={`flex-1 py-2.5 text-center text-xs font-black uppercase tracking-wider border-b-4 ${
            currentTab === 'komunitas'
              ? 'border-bauhaus-blue text-bauhaus-blue bg-neutral-100'
              : 'border-transparent text-neutral-600'
          }`}
        >
          Komunitas
        </button>
        <button
          type="button"
          onClick={() => handleNav('akun', '/dashboard?tab=akun')}
          className={`flex-1 py-2.5 text-center text-xs font-black uppercase tracking-wider border-b-4 ${
            currentTab === 'akun'
              ? 'border-bauhaus-blue text-bauhaus-blue bg-neutral-100'
              : 'border-transparent text-neutral-600'
          }`}
        >
          Akun
        </button>
      </div>
    </header>
  )
}
