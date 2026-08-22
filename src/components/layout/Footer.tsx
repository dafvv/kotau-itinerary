import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="w-full bg-[#121212] border-t-4 border-bauhaus-red text-neutral-300 py-8 px-6 lg:px-20 mt-0 z-10 relative">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Brand Column */}
        <div className="flex flex-col gap-2">
          <Link to="/" className="font-display font-bold text-bauhaus-yellow text-[18px] tracking-tight">
            KotaU
          </Link>
          <p className="text-xs leading-relaxed max-w-sm text-neutral-300">
            Platform eksplorasi perkotaan dan perencana perjalanan berbasis komunitas Indonesia.
          </p>
          <p className="text-[11px] text-neutral-500 mt-3">
            © 2026 KotaU. Hak cipta dilindungi.
          </p>
        </div>

        {/* Navigation Column */}
        <div className="flex flex-col gap-2">
          <h4 className="text-[11px] font-bold uppercase tracking-widest text-bauhaus-yellow">
            NAVIGASI
          </h4>
          <div className="flex flex-col gap-1 text-xs">

            <Link to="/itinerary" className="hover:text-bauhaus-yellow transition-colors">Itinerary Builder</Link>
            <Link to="/articles" className="hover:text-bauhaus-yellow transition-colors">Panduan Travel</Link>
            <Link to="/feed" className="hover:text-bauhaus-yellow transition-colors">Komunitas</Link>
          </div>
        </div>

        {/* Local Partner Column */}
        <div className="flex flex-col gap-2">
          <h4 className="text-[11px] font-bold uppercase tracking-widest text-bauhaus-yellow">
            MITRA LOKAL
          </h4>
          <div className="flex flex-col gap-1 text-xs">
            <Link to="/dashboard-lc" className="hover:text-bauhaus-yellow transition-colors">Dashboard Mitra Lokal (LC)</Link>
            <Link to="/dashboard-lg" className="hover:text-bauhaus-yellow transition-colors">Dashboard Pemda (LG)</Link>
            <Link to="/articles" className="hover:text-bauhaus-yellow transition-colors">Panduan Mitra</Link>
          </div>
        </div>

        {/* Legal & Help Column */}
        <div className="flex flex-col gap-2">
          <h4 className="text-[11px] font-bold uppercase tracking-widest text-bauhaus-yellow">
            BANTUAN & LEGAL
          </h4>
          <div className="flex flex-col gap-1 text-xs">
            <a href="#" className="hover:text-bauhaus-yellow transition-colors">Pusat Bantuan</a>
            <a href="#" className="hover:text-bauhaus-yellow transition-colors">Kebijakan Privasi</a>
            <a href="#" className="hover:text-bauhaus-yellow transition-colors">Syarat & Ketentuan</a>
            <a href="#" className="hover:text-bauhaus-yellow transition-colors">Kontak Tim</a>
          </div>
        </div>

      </div>
    </footer>
  )
}

