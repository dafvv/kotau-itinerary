import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Compass,
  Download,
  Globe,
  MapPin,
  Route,
  Store,
  UtensilsCrossed,
  Landmark,
} from 'lucide-react'
import { fetchPOIs } from '@/lib/api/poi'
import borobudurImg from '../assets/images/borobudur.webp'
import { EASE_OUT } from '@/lib/motion'

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (customDelay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: EASE_OUT, delay: customDelay },
  }),
}

function LoadingScreen({ onComplete, isLoaded }: { onComplete: () => void; isLoaded: boolean }) {
  return (
    <motion.div
      initial={{ y: 0 }}
      animate={isLoaded ? { y: '-100%' } : { y: 0 }}
      transition={{ duration: 0.8, delay: 0.8, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={(def: any) => {
        if (def && def.y === '-100%') onComplete()
      }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bauhaus-blue text-white"
    >
      <motion.div 
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="flex flex-col items-center gap-6"
      >
        <div className="flex items-center gap-4">
          <span className="w-8 h-8 bg-bauhaus-yellow border-2 border-neutral-900 rounded-none inline-block shadow-hard" />
          <span className="w-8 h-8 bg-bauhaus-red border-2 border-neutral-900 rounded-full inline-block shadow-hard" />
          <span className="w-8 h-8 bg-white border-2 border-neutral-900 rotate-45 inline-block shadow-hard" />
        </div>
        <h1 className="font-display font-black text-6xl md:text-8xl tracking-tighter uppercase leading-[0.9]">
          KotaU
        </h1>
      </motion.div>
    </motion.div>
  )
}

export function HomePage() {
  const [highlightImage, setHighlightImage] = useState<string>(borobudurImg)
  const [showLoading, setShowLoading] = useState(true)
  const [dataLoaded, setDataLoaded] = useState(false)

  // Always show loading screen on mount

  useEffect(() => {
    fetchPOIs()
      .then((pois) => {
        if (pois && pois.length > 0) {
          const cover = pois.find((p) => p.cover_image_url)?.cover_image_url
          if (cover) {
            setHighlightImage(cover)
          }
        }
      })
      .catch(() => {
        // fallback to local borobudur image
      })
      .finally(() => {
        setDataLoaded(true)
      })
  }, [])

  return (
    <div className="w-full min-h-screen bg-[#F0F0F0] text-[#121212] py-12 px-4 md:py-16 md:px-6 lg:py-24 lg:px-8 flex flex-col">
      {showLoading && (
        <LoadingScreen onComplete={() => setShowLoading(false)} isLoaded={dataLoaded} />
      )}
      {/* 12-Column Asymmetric Bauhaus Constructivist Composition */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 w-full max-w-screen-2xl mx-auto">

        {/* 1. HERO / ANCHOR CELL (Span 8 Cols) - Solid Bauhaus Blue with Constructivist Shapes */}
        <motion.div
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          custom={0}
          className="lg:col-span-8 bg-bauhaus-blue text-white border-2 border-neutral-900 rounded-none py-4 px-8 flex flex-col justify-between relative overflow-hidden shadow-hard min-h-[380px]"
        >
          {/* Abstract Bauhaus Geometric Composition Overlay */}
          <div className="absolute -right-8 -bottom-8 w-44 h-44 rounded-full bg-bauhaus-red border-4 border-neutral-900 opacity-90 pointer-events-none z-0" />
          <div className="absolute right-20 -bottom-4 w-28 h-28 bg-bauhaus-yellow border-4 border-neutral-900 rotate-45 opacity-90 pointer-events-none z-0" />
          <div className="absolute right-8 top-8 w-12 h-12 bg-white border-2 border-neutral-900 opacity-20 pointer-events-none z-0" />

          <div className="relative z-10">
            {/* Top geometric badge */}
            <div className="flex items-center gap-2 mb-4">
              <span className="w-3 h-3 bg-bauhaus-yellow border border-neutral-900 rounded-none inline-block" />
              <span className="w-3 h-3 bg-bauhaus-red border border-neutral-900 rounded-full inline-block" />
              <span className="w-3 h-3 bg-white border border-neutral-900 rotate-45 inline-block" />
              <span className="text-[11px] font-black uppercase tracking-widest text-bauhaus-yellow ml-1">
                Nusantara Platform
              </span>
            </div>

            {/* Massive Constructivist Headline */}
            <h1 className="font-display font-black text-5xl sm:text-7xl lg:text-8xl tracking-tighter uppercase leading-[0.9] text-white">
              KotaU
            </h1>
            <p className="text-xs sm:text-sm font-black uppercase tracking-widest text-bauhaus-yellow mt-2">
              Bikin Itinerary & Jelajah Kota
            </p>

            <p className="text-sm sm:text-base text-neutral-100 max-w-xl mt-4 leading-relaxed font-medium">
              Platform komunitas modern untuk merancang itinerary perjalanan, menemukan titik wisata lokal terverifikasi, dan berbagi rute bersama traveler se-Indonesia.
            </p>
          </div>

          {/* Action CTAs */}
          <div className="relative z-10 flex flex-wrap items-center gap-4 mt-8 pt-6 border-t-2 border-white/20">
            <Link
              to="/auth"
              className="px-6 py-3.5 bg-bauhaus-yellow hover:bg-bauhaus-yellow/90 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-neutral-900 font-black text-xs uppercase tracking-widest border-2 border-neutral-900 shadow-hard rounded-none transition-all inline-flex items-center gap-2"
            >
              <span>Mulai Eksplorasi</span>
              <ArrowRight size={18} strokeWidth={2.5} />
            </Link>
          </div>
        </motion.div>

        {/* 2. METRIC / STAT BLOCK (Span 4 Cols) - Solid Bauhaus Yellow Block */}
        <motion.div
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          custom={0.05}
          className="lg:col-span-4 bg-bauhaus-yellow text-neutral-900 border-2 border-neutral-900 rounded-none py-4 px-8 flex flex-col justify-between shadow-hard relative overflow-hidden"
        >
          {/* Corner decoration shape */}
          <div className="absolute top-0 right-0 w-8 h-8 bg-bauhaus-red border-l-2 border-b-2 border-neutral-900" />

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-black uppercase tracking-widest text-neutral-900">
                Statistik Komunitas
              </span>
            </div>
            <h3 className="font-display font-black text-xl uppercase tracking-tighter text-neutral-900">
              Itinerary Aktif
            </h3>

            {/* Massive Metric Display */}
            <div className="mt-4 mb-2">
              <div className="font-display font-black text-6xl sm:text-7xl tracking-tighter text-neutral-900 leading-none">
                1.2k+
              </div>
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-800 mt-2">
                Rencana perjalanan terbit
              </p>
            </div>
          </div>

          <div className="pt-4 border-t-2 border-neutral-900 flex items-center justify-between text-xs font-black uppercase tracking-wider text-neutral-900">
            <span className="flex items-center gap-1.5">
              <Globe size={16} strokeWidth={2} />
              85+ Kota
            </span>
            <span>·</span>
            <span className="bg-neutral-900 text-white px-2 py-0.5 font-bold">4.9 ★ RATING</span>
          </div>
        </motion.div>

        {/* 3. ITINERARY BUILDER (Span 5 Cols) - Clean Constructivist Card */}
        <motion.div
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          custom={0.1}
          className="lg:col-span-5 bg-white text-neutral-900 border-2 border-neutral-900 rounded-none py-4 px-8 flex flex-col justify-between shadow-hard relative group hover:-translate-y-1 transition-transform duration-200"
        >
          {/* Accent indicator */}
          <div className="absolute top-3 right-3 w-3 h-3 rounded-full bg-bauhaus-red border-2 border-neutral-900" />

          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[11px] font-black uppercase tracking-widest text-bauhaus-blue">
                Fitur Unggulan
              </span>
              <Route size={16} strokeWidth={2.5} className="text-bauhaus-blue" />
            </div>
            <h3 className="font-display font-black text-2xl uppercase tracking-tighter text-neutral-900">
              Itinerary Builder
            </h3>
            <p className="text-xs font-medium text-neutral-600 mt-1">
              Atur rute harian drag-and-drop dengan kalkulasi transit akurat.
            </p>
          </div>

          {/* Constructivist Step Route Preview */}
          <div className="my-4 py-3 border-y-2 border-neutral-900 relative">
            <div className="relative flex items-center justify-between text-xs font-black uppercase">
              <div className="absolute top-1/2 left-3 right-3 h-1 bg-neutral-900 -translate-y-1/2 z-0" />

              <div className="relative z-10 flex items-center gap-1 bg-white pr-2">
                <span className="w-6 h-6 bg-bauhaus-blue text-white text-[10px] font-black flex items-center justify-center border-2 border-neutral-900">
                  01
                </span>
                <span className="text-[11px]">Prambanan</span>
              </div>
              <div className="relative z-10 flex items-center gap-1 bg-white px-2">
                <span className="w-6 h-6 bg-bauhaus-yellow text-neutral-900 text-[10px] font-black flex items-center justify-center border-2 border-neutral-900">
                  02
                </span>
                <span className="text-[11px]">Malioboro</span>
              </div>
              <div className="relative z-10 flex items-center gap-1 bg-white pl-2">
                <span className="w-6 h-6 bg-bauhaus-red text-white text-[10px] font-black flex items-center justify-center border-2 border-neutral-900">
                  03
                </span>
                <span className="text-[11px]">Alun-Alun</span>
              </div>
            </div>
          </div>

          <Link
            to="/itinerary"
            className="font-black text-xs uppercase tracking-wider text-bauhaus-blue hover:text-bauhaus-red inline-flex items-center gap-1.5 transition-colors group/link"
          >
            <span>Mulai Susun Rute</span>
            <ArrowRight size={16} strokeWidth={2.5} className="group-hover/link:translate-x-1 transition-transform" />
          </Link>
        </motion.div>

        {/* 4. JELAJAHI PERKOTAAN (Span 7 Cols) - Spatial Map Overview */}
        <motion.div
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          custom={0.15}
          className="lg:col-span-7 bg-white text-neutral-900 border-2 border-neutral-900 rounded-none py-4 px-8 flex flex-col justify-between shadow-hard relative group hover:-translate-y-1 transition-transform duration-200"
        >
          <div className="absolute top-3 right-3 w-3 h-3 bg-bauhaus-yellow border-2 border-neutral-900" />

          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[11px] font-black uppercase tracking-widest text-bauhaus-blue">
                Peta Spasial
              </span>
              <Compass size={16} strokeWidth={2.5} className="text-bauhaus-blue" />
            </div>
            <h3 className="font-display font-black text-2xl uppercase tracking-tighter text-neutral-900">
              Jelajahi Perkotaan
            </h3>
            <p className="text-xs font-medium text-neutral-600 mt-1">
              Peta interaktif titik wisata presisi & jalur transportasi publik lokal.
            </p>
          </div>

          {/* City Filter Pills */}
          <div className="my-4 flex flex-wrap gap-2.5">
            {[
              { name: 'Jakarta', count: '142 POI', color: 'bg-bauhaus-blue text-white' },
              { name: 'Yogyakarta', count: '98 POI', color: 'bg-bauhaus-yellow text-neutral-900' },
              { name: 'Bali', count: '185 POI', color: 'bg-bauhaus-red text-white' },
              { name: 'Bandung', count: '76 POI', color: 'bg-neutral-100 text-neutral-900' },
            ].map((city) => (
              <Link
                key={city.name}
                to={`/articles`}
                className={`px-3.5 py-2 text-xs font-black uppercase tracking-wider border-2 border-neutral-900 ${city.color} hover:-translate-y-0.5 active:translate-x-[1px] active:translate-y-[1px] shadow-hard-sm transition-all`}
              >
                {city.name} <span className="opacity-75 font-mono text-[10px]">({city.count})</span>
              </Link>
            ))}
          </div>


        </motion.div>

        {/* 5. TRAVEL GUIDE (Span 5 Cols) */}
        <motion.div
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          custom={0.2}
          className="lg:col-span-5 bg-white text-neutral-900 border-2 border-neutral-900 rounded-none py-4 px-8 flex flex-col justify-between shadow-hard relative hover:-translate-y-1 transition-transform duration-200"
        >
          <div className="absolute top-3 right-3 w-3 h-3 bg-bauhaus-blue border-2 border-neutral-900 rotate-45" />

          <div>
            <span className="text-[14px] font-black uppercase tracking-widest text-neutral-600 block mb-1">
              Kurasi Editorial
            </span>
            <h3 className="font-display font-black text-3xl uppercase tracking-tighter text-neutral-900">
              Travel Guide
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-4 my-5 flex-1 min-h-[160px]">
            {/* Kuliner Legendaris */}
            <div className="relative border-2 border-neutral-900 group overflow-hidden bg-neutral-200">
              <img 
                src={highlightImage} 
                alt="Kuliner" 
                className="absolute inset-0 w-full h-full object-cover grayscale opacity-60 group-hover:scale-105 group-hover:grayscale-0 transition-all duration-500" 
              />
              {/* Geometric overlay to ensure text readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-0" />
              
              <div className="absolute inset-0 flex flex-col justify-between p-3 z-10">
                <div className="self-end bg-bauhaus-yellow border-2 border-neutral-900 px-2 py-1 text-[10px] font-mono font-black text-neutral-900 uppercase">
                  12 Spot
                </div>
                <div>
                  <UtensilsCrossed size={20} strokeWidth={2.5} className="text-bauhaus-yellow mb-1" />
                  <span className="text-sm font-black uppercase text-white leading-none block">
                    Kuliner<br/>Legendaris
                  </span>
                </div>
              </div>
            </div>

            {/* Wisata Heritage */}
            <div className="relative border-2 border-neutral-900 group overflow-hidden bg-neutral-200">
              <img 
                src={borobudurImg} 
                alt="Heritage" 
                className="absolute inset-0 w-full h-full object-cover grayscale opacity-60 group-hover:scale-105 group-hover:grayscale-0 transition-all duration-500" 
              />
              {/* Geometric overlay to ensure text readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-0" />
              
              <div className="absolute inset-0 flex flex-col justify-between p-3 z-10">
                <div className="self-end bg-bauhaus-blue border-2 border-neutral-900 px-2 py-1 text-[10px] font-mono font-black text-white uppercase">
                  8 Spot
                </div>
                <div>
                  <Landmark size={20} strokeWidth={2.5} className="text-bauhaus-blue mb-1" />
                  <span className="text-sm font-black uppercase text-white leading-none block">
                    Wisata<br/>Heritage
                  </span>
                </div>
              </div>
            </div>
          </div>

          <Link
            to="/articles"
            className="font-black text-sm uppercase tracking-wider text-neutral-900 hover:text-bauhaus-red inline-flex items-center gap-1.5 transition-colors group/link mt-4"
          >
            <span>Baca Panduan</span>
            <ArrowRight size={20} strokeWidth={2.5} className="group-hover/link:translate-x-1 transition-transform" />
          </Link>
        </motion.div>

        {/* 6. DESTINASI UNGGULAN (Span 7 Cols) - Grayscale photo with Bauhaus frame */}
        <motion.div
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          custom={0.25}
          className="lg:col-span-7 bg-white text-neutral-900 border-2 border-neutral-900 rounded-none py-4 px-8 flex flex-col justify-between shadow-hard group hover:-translate-y-1 transition-transform duration-200"
        >
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[15px] font-black uppercase tracking-widest text-neutral-600">
                Sorotan Destinasi
              </span>
              <span className="text-[14px] font-mono font-black text-bauhaus-red">
                7.6079° S, 110.2038° E
              </span>
            </div>
            <h3 className="font-display font-black text-4xl uppercase tracking-tighter text-neutral-900">
              Candi Borobudur
            </h3>
          </div>

          {/* Photographic Frame with Grayscale to Color hover */}
          <div className="my-4 flex-1 w-full rounded-none overflow-hidden border-2 border-neutral-900 relative bg-neutral-200 min-h-[150px]">
            <img
              src={highlightImage}
              alt="Candi Borobudur"
              className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
            />
            <div className="absolute bottom-2 left-2 bg-neutral-900 text-white text-[14px] font-black uppercase tracking-widest px-3 py-1 border border-neutral-900">
              World Heritage Site
            </div>
          </div>


        </motion.div>

        {/* 7. KOMUNITAS / CERITA FEED (Span 3 Cols) - temporarily commented out per PRD
        <motion.div
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          custom={0.3}
          className="lg:col-span-3 bg-white text-neutral-900 border-2 border-neutral-900 rounded-none p-6 flex flex-col justify-between shadow-hard hover:-translate-y-1 transition-transform duration-200"
        >
          <div>
            <span className="text-[11px] font-black uppercase tracking-widest text-neutral-600 block mb-1">
              Komunitas
            </span>
            <h3 className="font-display font-black text-2xl uppercase tracking-tighter text-neutral-900">
              Cerita Feed
            </h3>
          </div>

          <div className="my-3 py-3 border-y-2 border-neutral-900 flex items-center justify-between">
            <div className="flex items-center -space-x-2">
              <img src={avatarBudi} alt="Budi" className="w-8 h-8 object-cover rounded-full border-2 border-neutral-900 grayscale hover:grayscale-0 transition-all" />
              <img src={avatarSiti} alt="Siti" className="w-8 h-8 object-cover rounded-full border-2 border-neutral-900 grayscale hover:grayscale-0 transition-all" />
              <img src={avatarAgus} alt="Agus" className="w-8 h-8 object-cover rounded-full border-2 border-neutral-900 grayscale hover:grayscale-0 transition-all" />
              <div className="w-8 h-8 bg-bauhaus-red text-white text-[10px] font-black flex items-center justify-center border-2 border-neutral-900 rounded-full">
                +99
              </div>
            </div>
            <span className="text-xs font-black uppercase text-bauhaus-blue">500+ Post</span>
          </div>

          <Link
            to="/feed"
            className="font-black text-xs uppercase tracking-wider text-neutral-900 hover:text-bauhaus-red inline-flex items-center gap-1.5 transition-colors group/link"
          >
            <span>Lihat Feed</span>
            <ArrowRight size={16} strokeWidth={2.5} className="group-hover/link:translate-x-1 transition-transform" />
          </Link>
        </motion.div>
        */}

        {/* 8. ACTION / CONVERSION (Span 7 Cols) - Solid Bauhaus Red Card */}
        <motion.div
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          custom={0.35}
          className="lg:col-span-7 bg-bauhaus-red text-white border-2 border-neutral-900 rounded-none py-4 px-8 flex flex-col justify-between shadow-hard relative overflow-hidden"
        >
          <div className="relative z-10">
            <span className="text-[11px] font-black uppercase tracking-widest text-bauhaus-yellow block mb-1">
              Kemitraan Lokal (LC)
            </span>
            <h3 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tighter text-white">
              Punya Usaha Lokal?
            </h3>
            <p className="text-xs sm:text-sm font-medium text-neutral-100 mt-2 max-w-lg">
              Daftarkan penginapan, restoran kuliner, atau jasa rental Anda ke direktori resmi KotaU untuk dijangkau ribuan traveler.
            </p>
          </div>

          <div className="relative z-10 mt-6">
            <Link
              to="/auth"
              className="w-full sm:w-fit px-6 py-3.5 bg-bauhaus-yellow hover:bg-bauhaus-yellow/90 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-neutral-900 font-black text-xs uppercase tracking-widest border-2 border-neutral-900 shadow-hard rounded-none transition-all inline-flex items-center justify-center gap-2"
            >
              <Store size={18} strokeWidth={2.5} />
              <span>Daftar Sebagai Mitra</span>
            </Link>
          </div>
        </motion.div>

        {/* 9. BAWA TANPA KONEKSI (Span 5 Cols) - Utilities */}
        <motion.div
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          custom={0.4}
          className="lg:col-span-5 bg-white text-neutral-900 border-2 border-neutral-900 rounded-none py-4 px-8 flex flex-col justify-between shadow-hard relative hover:-translate-y-1 transition-transform duration-200"
        >
          <div>
            <span className="text-[11px] font-black uppercase tracking-widest text-neutral-600 block mb-1">
              Offline Utilities
            </span>
            <h3 className="font-display font-black text-2xl uppercase tracking-tighter text-neutral-900">
              Bawa Tanpa Internet
            </h3>
          </div>

          <div className="space-y-2.5 my-3 py-3 border-y-2 border-neutral-900">
            <div className="flex items-center justify-between text-xs font-black uppercase">
              <span className="flex items-center gap-2">
                <Download size={16} strokeWidth={2.5} className="text-bauhaus-blue" />
                PDF Export Itinerary
              </span>
              <span className="bg-bauhaus-yellow text-neutral-900 border border-neutral-900 px-1.5 py-0.5 text-[10px] font-mono font-bold">A4 Siap Cetak</span>
            </div>
            <div className="flex items-center justify-between text-xs font-black uppercase">
              <span className="flex items-center gap-2">
                <MapPin size={16} strokeWidth={2.5} className="text-bauhaus-red" />
                Google Maps Route Sync
              </span>
              <span className="bg-bauhaus-blue text-white border border-neutral-900 px-1.5 py-0.5 text-[10px] font-mono font-bold">Rute Offline</span>
            </div>
          </div>

          <Link
            to="/itinerary"
            className="font-black text-xs uppercase tracking-wider text-bauhaus-blue hover:text-bauhaus-red inline-flex items-center gap-1.5 transition-colors group/link"
          >
            <span>Coba Ekspor Rute</span>
            <ArrowRight size={16} strokeWidth={2.5} className="group-hover/link:translate-x-1 transition-transform" />
          </Link>
        </motion.div>

      </div>
    </div>
  )
}

