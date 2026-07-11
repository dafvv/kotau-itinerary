import { Link } from 'react-router-dom'
import kotauLogo from '@/assets/logo/kotauLogo.webp'

export function Footer() {
  return (
    <footer className="w-full bg-surface-card border-t border-border text-text-secondary transition-colors duration-300 py-12 md:py-16 mt-16 z-10 relative">
      <div className="max-w-[1920px] mx-auto px-6 sm:px-8 lg:px-12 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
        
        {/* Column 1: Brand Info */}
        <div className="flex flex-col gap-4">
          <Link to="/" className="flex items-center w-fit" aria-label="KotaU — Beranda">
            <img src={kotauLogo} alt="KotaU Logo" className="h-10 w-auto" />
          </Link>
          <p className="text-sm font-medium leading-relaxed max-w-sm">
            Platform Nusantara Digital City untuk merencanakan perjalanan, berinteraksi dengan komunitas lokal, dan menjelajahi keindahan Indonesia secara interaktif.
          </p>
          {/* Social Icons */}
          <div className="flex items-center gap-4 mt-2">
            <a href="#" className="w-8 h-8 rounded-full bg-surface flex items-center justify-center text-text-primary hover:bg-brand-blue hover:text-white transition-colors animate-float" aria-label="Instagram">
              <span className="material-symbols-outlined text-[18px]">photo_camera</span>
            </a>
            <a href="#" className="w-8 h-8 rounded-full bg-surface flex items-center justify-center text-text-primary hover:bg-brand-red hover:text-white transition-colors animate-float" style={{ animationDelay: '0.5s' }} aria-label="YouTube">
              <span className="material-symbols-outlined text-[18px]">play_circle</span>
            </a>
            <a href="#" className="w-8 h-8 rounded-full bg-surface flex items-center justify-center text-text-primary hover:bg-black hover:text-white transition-colors animate-float" style={{ animationDelay: '1s' }} aria-label="TikTok">
              <span className="material-symbols-outlined text-[18px]">chat_bubble</span>
            </a>
          </div>
        </div>

        {/* Column 2: Fitur Utama */}
        <div className="flex flex-col gap-4">
          <h4 className="font-display font-bold text-text-primary text-base">Fitur Utama</h4>
          <ul className="flex flex-col gap-3 text-sm font-medium">
            <li>
              <Link to="/explore" className="hover:text-brand-blue transition-colors">Spatial Discovery</Link>
            </li>
            <li>
              <Link to="/itinerary" className="hover:text-brand-blue transition-colors">Itinerary Builder</Link>
            </li>
            <li>
              <Link to="/" className="hover:text-brand-blue transition-colors">AI Trip Planner</Link>
            </li>
            <li>
              <Link to="/listing" className="hover:text-brand-blue transition-colors">Kemitraan Usaha</Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Kontak Info */}
        <div className="flex flex-col gap-4">
          <h4 className="font-display font-bold text-text-primary text-base">Kontak</h4>
          <ul className="flex flex-col gap-3 text-sm font-medium">
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-brand-blue">mail</span>
              <span>info@kotau.id</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-brand-blue">call</span>
              <span>+62 812-3456-7890</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-brand-blue">location_on</span>
              <span>Jakarta, Indonesia</span>
            </li>
          </ul>
        </div>

      </div>

      {/* Bottom Bar */}
      <div className="max-w-[1920px] mx-auto px-6 sm:px-8 lg:px-12 mt-12 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold">
        <span>© 2026 KotaU.</span>
        <div className="flex items-center gap-6">
          <a href="#" className="hover:text-brand-blue transition-colors">Syarat & Ketentuan</a>
          <a href="#" className="hover:text-brand-blue transition-colors">Kebijakan Privasi</a>
        </div>
      </div>
    </footer>
  )
}
