import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'

export function Footer() {
  return (
    <footer className="w-full bg-surface-card border-t border-stone-200 text-stone-600 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand */}
        <div className="space-y-2.5 md:col-span-2">
          <Link to="/" className="inline-flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-primary-600 text-white flex items-center justify-center">
              <Compass size={15} strokeWidth={1.75} />
            </span>
            <span className="font-display font-semibold text-lg text-stone-900">
              KotaU
            </span>
          </Link>
          <p className="text-xs leading-relaxed max-w-sm text-stone-500">
            Platform eksplorasi kota, perencana itinerary harian, dan panduan komunitas
            untuk menjelajahi destinasi di seluruh Indonesia.
          </p>
          <p className="text-xs text-stone-400 pt-1">
            © 2026 KotaU. Hak cipta dilindungi.
          </p>
        </div>

        {/* Navigation */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-semibold text-stone-900">Jelajahi</h4>
          <ul className="space-y-1.5 text-xs">
            <li>
              <Link to="/explore" className="hover:text-primary-700 transition-colors">
                Eksplorasi Peta
              </Link>
            </li>
            <li>
              <Link to="/trips" className="hover:text-primary-700 transition-colors">
                Rencana Perjalanan
              </Link>
            </li>
            <li>
              <Link to="/guides" className="hover:text-primary-700 transition-colors">
                Panduan Travel
              </Link>
            </li>
            <li>
              <Link to="/feed" className="hover:text-primary-700 transition-colors">
                Feed Komunitas
              </Link>
            </li>
          </ul>
        </div>

        {/* Account & Ecosystem */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-semibold text-stone-900">Akun & Ekosistem</h4>
          <ul className="space-y-1.5 text-xs">
            <li>
              <Link to="/account" className="hover:text-primary-700 transition-colors">
                Pengaturan Akun
              </Link>
            </li>
            <li>
              <Link to="/write-guide" className="hover:text-primary-700 transition-colors">
                Tulis Panduan
              </Link>
            </li>
            <li>
              <Link to="/dashboard-lc" className="hover:text-primary-700 transition-colors">
                Mitra Lokal (LC)
              </Link>
            </li>
            <li>
              <Link to="/dashboard-lg" className="hover:text-primary-700 transition-colors">
                Pemerintah Daerah (LG)
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
