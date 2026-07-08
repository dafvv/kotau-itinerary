import { Link } from 'react-router-dom'
import { useTheme } from '@/hooks/useTheme'

export function LandingNavbar() {
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="absolute top-0 left-0 right-0 z-[--z-sticky] px-6 sm:px-8 py-6 flex justify-between items-center w-full max-w-[1600px] mx-auto">
      <Link to="/" className="flex items-center" aria-label="KotaU — Beranda">
        <KotaULogo />
      </Link>

      <div className="flex items-center gap-6">
        <button
          onClick={toggleTheme}
          className="text-text-primary hover:text-brand-blue transition-colors cursor-pointer"
          aria-label={theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
        >
          {theme === 'dark' ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
        </button>
        <Link
          to="/auth"
          className="text-text-primary font-bold text-sm hover:text-brand-blue transition-colors cursor-pointer"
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
    <span className="font-display font-black text-2xl tracking-tight">
      <span className="text-brand-blue">Kota</span>
      <span className="text-brand-red">U</span>
    </span>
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
