import { Link } from 'react-router-dom'
import { BrandLogo } from './BrandLogo'

export function Footer() {
  return (
    <footer className="w-full bg-surface-cream border-t border-ink-200/75 text-ink-600 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand */}
        <div className="space-y-3 md:col-span-2">
          <Link to="/" className="group inline-flex items-center">
            <BrandLogo size="md" />
          </Link>
          <p className="text-sm leading-relaxed max-w-sm text-ink-500">
            Platform eksplorasi kota, perencana itinerary harian, dan panduan komunitas
            untuk menjelajahi destinasi di seluruh Indonesia.
          </p>
          <p className="text-xs text-ink-400 pt-1">
            © 2026 KotaU. Hak cipta dilindungi.
          </p>
        </div>

        {/* Navigation */}
        <div className="space-y-3">
          <h4 className="font-display font-semibold text-sm text-ink-900">
            Jelajahi
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/explore" className="hover:text-primary-600 transition-colors">
                Eksplorasi Peta
              </Link>
            </li>
            <li>
              <Link to="/trips" className="hover:text-primary-600 transition-colors">
                Rencana Perjalanan
              </Link>
            </li>
            <li>
              <Link to="/guides" className="hover:text-primary-600 transition-colors">
                Panduan Travel
              </Link>
            </li>
            <li>
              <Link to="/feed" className="hover:text-primary-600 transition-colors">
                Feed Komunitas
              </Link>
            </li>
          </ul>
        </div>

        {/* Account & Ecosystem */}
        <div className="space-y-3">
          <h4 className="font-display font-semibold text-sm text-ink-900">
            Akun & Ekosistem
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/account" className="hover:text-primary-600 transition-colors">
                Pengaturan Akun
              </Link>
            </li>
            <li>
              <Link to="/write-guide" className="hover:text-primary-600 transition-colors">
                Tulis Panduan
              </Link>
            </li>
            <li>
              <Link to="/dashboard-lc" className="hover:text-primary-600 transition-colors">
                Mitra Lokal (LC)
              </Link>
            </li>
            <li>
              <Link to="/dashboard-lg" className="hover:text-primary-600 transition-colors">
                Pemerintah Daerah (LG)
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
