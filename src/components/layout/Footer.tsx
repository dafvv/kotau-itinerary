import { Link } from 'react-router-dom'
import { BrandLogo } from './BrandLogo'

export function Footer() {
  return (
    <footer className="w-full bg-cream px-4 sm:px-8 pt-16 pb-12 sm:pt-24 sm:pb-14">
      <div className="max-w-[1200px] mx-auto pt-8 border-t border-hairline flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
            <Link to="/" className="group inline-flex items-center shrink-0">
              <BrandLogo size="sm" />
            </Link>
            <p className="text-[15px] text-ink-500 font-medium max-w-xl leading-relaxed">
              Platform eksplorasi kota, perencana itinerary harian, dan panduan komunitas Indonesia.
            </p>
          </div>
          <p className="text-[14px] text-ink-400 font-medium shrink-0">
            © 2026 KotaU
          </p>
        </div>

        <nav
          aria-label="Navigasi Footer"
          className="flex flex-wrap gap-x-6 gap-y-2.5 text-[15px] font-semibold text-ink-500"
        >
          <Link to="/explore" className="hover:text-primary-600 transition-colors">
            Eksplorasi Peta
          </Link>
          <Link to="/trips" className="hover:text-primary-600 transition-colors">
            Rencana Perjalanan
          </Link>
          <Link to="/guides" className="hover:text-primary-600 transition-colors">
            Panduan Travel
          </Link>
          <Link to="/feed" className="hover:text-primary-600 transition-colors">
            Feed Komunitas
          </Link>
          <Link to="/write-guide" className="hover:text-primary-600 transition-colors">
            Tulis Panduan
          </Link>
          <Link to="/account" className="hover:text-primary-600 transition-colors">
            Pengaturan Akun
          </Link>
          <Link to="/dashboard-lc" className="hover:text-primary-600 transition-colors">
            Mitra Lokal
          </Link>
          <Link to="/dashboard-lg" className="hover:text-primary-600 transition-colors">
            Pemerintah Daerah
          </Link>
        </nav>
      </div>
    </footer>
  )
}
