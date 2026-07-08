import { KotaUMap } from '@/components/map/MapContainer'
import { Link } from 'react-router-dom'
import borobudurImg from '../assets/images/borobudur.webp'
import type { POIMarker } from '@/types/poi'

/**
 * Listing page (POI Detail) — Bento Layout
 */
export function ListingPage() {
  // Mock data for Borobudur (since this is a layout redesign)
  const poi: POIMarker = {
    id: 'poi-1',
    name: 'Candi Borobudur',
    category: 'destination',
    location: { type: 'Point', coordinates: [110.2038, -7.6079] },
    rating: 4.8,
    cover_image_url: borobudurImg
  }

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8 pt-4 lg:pt-6 min-h-screen">
      
      {/* Breadcrumb & Navigation */}
      <div className="mb-6 flex items-center gap-2 text-sm font-bold text-text-muted uppercase tracking-widest">
        <Link to="/explore" className="hover:text-brand-blue transition-colors cursor-pointer">Explore</Link>
        <span className="material-symbols-outlined text-[16px]">chevron_right</span>
        <span className="text-text-primary">Jawa Tengah</span>
        <span className="material-symbols-outlined text-[16px]">chevron_right</span>
        <span className="text-brand-blue truncate">Candi Borobudur</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
        
        {/* 1. Hero Card (8 cols) */}
        <div className="md:col-span-8 bg-surface-card rounded-[--radius-card] border border-border p-6 sm:p-8 relative overflow-hidden flex flex-col justify-end min-h-[360px] sm:min-h-[420px] group shadow-sm">
          {/* Overlapping Floating Image */}
          <div className="absolute inset-0 z-0">
             <img src={borobudurImg} alt="Borobudur Sunrise" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
             <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
          </div>
          
          <div className="relative z-10">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="px-3 py-1 bg-brand-blue text-white rounded text-[10px] font-bold uppercase tracking-widest shadow-sm">
                Destinasi Budaya
              </span>
              <div className="flex items-center gap-1 bg-black/50 backdrop-blur px-3 py-1 rounded text-white text-xs font-bold shadow-sm">
                 <span className="material-symbols-outlined text-[16px] text-accent-yellow fill-current" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                 {poi.rating} (2.4k Ulasan)
              </div>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-black text-white leading-tight mb-2 drop-shadow-md">
              {poi.name}
            </h1>
            <p className="text-white/80 font-medium text-lg flex items-center gap-2">
               <span className="material-symbols-outlined text-[20px]">location_on</span>
               Magelang, Jawa Tengah
            </p>
          </div>
          
          {/* Bookmark & Share buttons floating */}
          <div className="absolute top-6 right-6 z-10 flex gap-2">
            <button className="w-10 h-10 rounded-full bg-white/20 backdrop-blur hover:bg-white/40 text-white flex items-center justify-center transition-colors cursor-pointer" aria-label="Bagikan">
              <span className="material-symbols-outlined text-[20px]">share</span>
            </button>
            <button className="w-10 h-10 rounded-full bg-white/20 backdrop-blur hover:bg-white/40 text-white flex items-center justify-center transition-colors cursor-pointer" aria-label="Simpan">
              <span className="material-symbols-outlined text-[20px]">bookmark</span>
            </button>
          </div>
        </div>

        {/* 2. Quick Info Card (4 cols) */}
        <div className="md:col-span-4 flex flex-col gap-4 md:gap-6">
          <div className="flex-1 bg-surface-card rounded-[--radius-card] border border-border p-6 shadow-sm flex flex-col justify-center">
            <div className="w-10 h-10 rounded-lg bg-accent-yellow/10 text-accent-orange flex items-center justify-center mb-4">
               <span className="material-symbols-outlined">schedule</span>
            </div>
            <h3 className="font-display font-bold text-text-primary text-xl mb-1">Jam Operasional</h3>
            <p className="text-text-secondary font-medium">06:00 - 17:00 WIB</p>
            <p className="text-text-muted text-sm mt-2">Buka setiap hari (termasuk hari libur nasional).</p>
          </div>
          <div className="flex-1 bg-brand-blue text-white rounded-[--radius-card] p-6 shadow-sm flex flex-col justify-center">
            <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center mb-4">
               <span className="material-symbols-outlined">payments</span>
            </div>
            <h3 className="font-display font-bold text-xl mb-1">Tiket Masuk</h3>
            <p className="font-medium text-white/90">Mulai dari Rp 50.000</p>
            <p className="text-white/60 text-sm mt-2">Tersedia tiket terusan Candi Prambanan.</p>
          </div>
        </div>

        {/* 3. Map Card (4 cols) */}
        <div className="md:col-span-4 bg-surface-card rounded-[--radius-card] border border-border overflow-hidden h-[300px] shadow-sm relative group">
          <KotaUMap
            pois={[poi]}
            center={{ lat: -7.6079, lng: 110.2038 }}
            zoom={15}
            height="100%"
          />
          <div className="absolute inset-0 pointer-events-none ring-1 ring-inset ring-border rounded-[--radius-card] z-10" />
        </div>

        {/* 4. About Card (8 cols to complete the row) */}
        <div className="md:col-span-8 bg-surface-card rounded-[--radius-card] border border-border p-6 sm:p-8 shadow-sm">
          <h2 className="font-display font-black text-2xl text-text-primary mb-4 pb-4 border-b border-border/50">
            Tentang Destinasi
          </h2>
          <div className="prose prose-p:text-text-secondary prose-p:leading-relaxed max-w-none text-sm sm:text-base space-y-4">
            <p>
              Candi Borobudur adalah candi Buddha terbesar di dunia. Dibangun pada abad ke-9 pada masa pemerintahan Dinasti Syailendra, candi ini merupakan mahakarya arsitektur Buddha yang monumetal. Desain candi ini merupakan perpaduan unik antara konsep punden berundak dari prasejarah Nusantara dengan stupa dan mandala dari India.
            </p>
            <p>
              Terdiri dari enam teras bujur sangkar yang di atasnya terdapat tiga pelataran melingkar, dindingnya dihiasi dengan 2.672 panel relief dan aslinya terdapat 504 arca Buddha. Borobudur memiliki koleksi relief Buddha terlengkap dan terbanyak di dunia.
            </p>
          </div>
          
          <div className="mt-8 pt-6 border-t border-border/50 flex flex-wrap gap-2">
            {['Sejarah', 'Budaya', 'UNESCO', 'Fotografi'].map((tag) => (
              <span key={tag} className="px-3 py-1.5 bg-surface-secondary text-text-primary text-xs font-bold uppercase tracking-widest rounded border border-border hover:border-brand-blue cursor-pointer transition-colors">
                {tag}
              </span>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
