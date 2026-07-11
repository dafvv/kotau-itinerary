import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '@/hooks/useTheme'
import { useAuth } from '@/features/auth/useAuth'
import kotauLogo from '@/assets/logo/kotauLogo.webp'

export function LandingNavbar() {
  const { theme, toggleTheme } = useTheme()
  const { isAuthenticated } = useAuth()
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header className={`
      fixed top-0 left-0 right-0 z-30 px-6 sm:px-8 py-4 sm:py-6 flex justify-between items-center w-full max-w-[1920px] mx-auto transition-all duration-300 border-b
      ${isScrolled ? 'bg-surface/85 backdrop-blur-md shadow-sm border-border' : 'bg-transparent backdrop-blur-none shadow-none border-transparent'}
    `}>
      <div className="flex-1" />

      <div className="absolute left-1/2 -translate-x-1/2 flex items-center z-10">
        <Link to="/" aria-label="KotaU — Beranda">
          <KotaULogo />
        </Link>
      </div>

      <div className="flex-1 flex justify-end items-center gap-4 z-10">
        <button
          onClick={toggleTheme}
          className={`
            transition-all duration-300 cursor-pointer rounded-full p-2 flex items-center justify-center border
            ${isScrolled 
              ? 'text-text-primary border-border bg-surface-secondary/40 hover:bg-surface-secondary/80' 
              : 'text-white border-white/35 bg-black/20 backdrop-blur-sm hover:bg-black/40'
            }
          `}
          aria-label={theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
        >
          {theme === 'dark' ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
        </button>
        <Link
          to={isAuthenticated ? '/explore' : '/auth'}
          className={`
            font-bold text-sm transition-all duration-300 cursor-pointer rounded-full px-4 py-2 border flex items-center justify-center
            ${isScrolled
              ? 'text-text-primary border-border bg-surface-secondary/40 hover:bg-surface-secondary/80'
              : 'text-white border-white/35 bg-black/20 backdrop-blur-sm hover:bg-black/40'
            }
          `}
        >
          Masuk
        </Link>
      </div>
    </header>
  )
}

interface IconProps { className?: string }

function KotaULogo() {
  return (
    <img src={kotauLogo} alt="KotaU Logo" className="h-16 sm:h-20 w-auto" />
  )
}

function SunIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </svg>
  )
}

function MoonIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
    </svg>
  )
}
