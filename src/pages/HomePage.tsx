import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import borobudurImg from '../assets/images/borobudur.webp'
import mock1Img from '../assets/images/mock-1.webp'
import mock2Img from '../assets/images/mock-2.webp'
import mock3Img from '../assets/images/mock-3.webp'
import avatarBudi from '../assets/images/avatar-budi.webp'
import avatarSiti from '../assets/images/avatar-siti.webp'
import avatarAgus from '../assets/images/avatar-agus.webp'

/**
 * KotaU Home Page
 *
 * Layout: 3-Column Bentofolio Grid
 */

const cardVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6 } }
}

const heroImages = [borobudurImg, mock1Img, mock2Img, mock3Img]

export function HomePage() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % heroImages.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  return (
    // Removed max width, allowing the content to fill up the width of the page edge-to-edge
    <div className="w-full min-h-screen p-3 sm:p-4 pt-24 pb-4">
      {/* Strict 3-column layout mimicking Bentofolio */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 auto-rows-[450px] gap-3 sm:gap-4">
        
        {/* ── Row 1 ── */}
        
        {/* Hero Carousel (2 cols, 1 row) */}
        <motion.div 
          variants={cardVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
          className="lg:col-span-2 lg:row-span-1 rounded-[32px] p-8 md:p-12 relative overflow-hidden flex flex-col justify-end group shadow-sm hover:scale-[0.99] transition-transform duration-500 cursor-default"
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={currentImageIndex}
              src={heroImages[currentImageIndex]}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5 }}
              className="absolute inset-0 w-full h-full object-cover"
              alt="Hero Background"
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-black/50 transition-opacity duration-500" />
          
          <div className="relative z-10 text-white">
            <span className="inline-block px-4 py-1.5 bg-white/20 backdrop-blur-md text-white text-xs font-bold tracking-widest uppercase rounded-full mb-6">
              Nusantara Digital City
            </span>
            <h1 className="text-5xl sm:text-6xl font-display font-black leading-[1.05] tracking-tight mb-6">
              Jelajahi <br className="hidden sm:block"/>
              Indonesia <span className="text-brand-red">Bersama</span>
            </h1>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <p className="text-white/80 font-medium text-lg lg:text-xl leading-relaxed max-w-md">
                Platform komunitas modern untuk merencanakan perjalanan & menemukan destinasi.
              </p>
              <Link to="/explore" className="shrink-0 inline-flex items-center justify-center gap-2 bg-brand-blue text-white px-8 py-4 rounded-full font-bold hover:bg-brand-blue/90 transition-transform active:scale-95 shadow-lg cursor-pointer">
                <span>Mulai</span>
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Companion Image (1 col, 1 row) */}
        <motion.div 
          variants={cardVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
          className="lg:col-span-1 lg:row-span-1 rounded-[32px] overflow-hidden relative group hover:scale-[0.98] transition-transform duration-500 cursor-pointer"
        >
          <img src={borobudurImg} alt="Visual" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
        </motion.div>

        {/* ── Row 2: Features (Uniform sizes) ── */}

        {/* Feature 1: Spatial Discovery (1 col) */}
        <Link to="/explore" className="block h-full">
          <motion.div 
            variants={cardVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
            className="h-full bg-accent-yellow rounded-[32px] p-8 md:p-10 relative flex flex-col group overflow-hidden hover:scale-[0.98] transition-transform duration-500 cursor-pointer"
          >
            <h3 className="text-3xl font-display font-black text-black leading-tight z-10 relative">
              Spatial<br/>Discovery
            </h3>
            <p className="text-black/70 font-medium mt-3 z-10 relative max-w-[200px]">
              Eksplorasi peta interaktif dengan titik wisata presisi.
            </p>
            <div className="mt-auto relative z-10 pt-8">
               <div className="w-full h-32 bg-white/40 rounded-2xl border border-white/50 backdrop-blur flex items-center justify-center overflow-hidden">
                 <span className="material-symbols-outlined text-black/20 text-[80px] group-hover:scale-125 transition-transform duration-700">map</span>
               </div>
            </div>
            <div className="absolute top-8 right-8 w-12 h-12 bg-black text-white rounded-full flex items-center justify-center group-hover:scale-110 group-hover:-rotate-12 transition-transform duration-500">
              <span className="material-symbols-outlined text-[24px]">arrow_outward</span>
            </div>
          </motion.div>
        </Link>

        {/* Feature 2: Itinerary Builder (1 col) */}
        <Link to="/itinerary" className="block h-full">
          <motion.div 
            variants={cardVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
            className="h-full bg-accent-orange rounded-[32px] p-8 md:p-10 relative flex flex-col group overflow-hidden hover:scale-[0.98] transition-transform duration-500 cursor-pointer"
          >
            <h3 className="text-3xl font-display font-black text-white leading-tight z-10 relative">
              Itinerary<br/>Builder
            </h3>
            <p className="text-white/90 font-medium mt-3 z-10 relative max-w-[200px]">
              Susun rencana perjalanan dengan timeline intuitif.
            </p>
            <div className="mt-auto relative z-10 space-y-3 pt-8 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
              <div className="bg-white/95 backdrop-blur-xl rounded-2xl p-4 flex items-center gap-3 shadow-xl">
                <div className="w-10 h-10 rounded-xl bg-accent-orange/10 text-accent-orange flex items-center justify-center font-bold text-sm">08:00</div>
                <div className="h-3 bg-border/50 rounded-full w-2/3" />
              </div>
              <div className="bg-white/90 backdrop-blur-xl rounded-2xl p-4 flex items-center gap-3 shadow-xl ml-6">
                <div className="w-10 h-10 rounded-xl bg-brand-red/10 text-brand-red flex items-center justify-center font-bold text-sm">10:30</div>
                <div className="h-3 bg-border/50 rounded-full w-1/2" />
              </div>
            </div>
            <div className="absolute top-8 right-8 w-12 h-12 bg-white text-accent-orange rounded-full flex items-center justify-center group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500 shadow-lg">
              <span className="material-symbols-outlined text-[24px]">arrow_outward</span>
            </div>
          </motion.div>
        </Link>

        {/* Feature 3: Local Community (1 col) */}
        <motion.div 
          variants={cardVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
          className="h-full bg-surface-card rounded-[32px] border border-border p-8 md:p-10 relative flex flex-col group hover:border-brand-blue/50 hover:shadow-lg transition-all duration-500 cursor-default"
        >
          <h3 className="text-3xl font-display font-black text-text-primary leading-tight group-hover:text-brand-blue transition-colors duration-300">
            Local<br/>Community
          </h3>
          <p className="text-text-secondary font-medium mt-3 max-w-[200px]">
            Bagikan momen, ulasan, dan template itinerary.
          </p>
          <div className="mt-auto pt-8 flex items-end">
            <div className="flex -space-x-4 z-10 shrink-0 group-hover:space-x-1 transition-all duration-500">
              <img src={avatarBudi} className="w-16 h-16 rounded-full border-4 border-surface shadow-md object-cover hover:z-20 hover:scale-110 transition-transform" alt="User Budi" />
              <img src={avatarSiti} className="w-16 h-16 rounded-full border-4 border-surface shadow-md object-cover hover:z-20 hover:scale-110 transition-transform" alt="User Siti" />
              <img src={avatarAgus} className="w-16 h-16 rounded-full border-4 border-surface shadow-md object-cover hover:z-20 hover:scale-110 transition-transform" alt="User Agus" />
              <div className="w-16 h-16 rounded-full border-4 border-surface shadow-md bg-brand-red flex items-center justify-center font-bold text-white text-lg hover:z-20 hover:scale-110 transition-transform">
                +99
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Row 3: Call to Action / Stats ── */}

        {/* CTA (2 cols) */}
        <motion.div 
          variants={cardVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
          className="lg:col-span-2 lg:row-span-1 bg-brand-red rounded-[32px] p-8 md:p-12 flex flex-col justify-center text-white relative overflow-hidden group hover:scale-[0.99] transition-transform duration-500 cursor-pointer"
        >
           <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-20 group-hover:opacity-40 transition-opacity duration-700 pointer-events-none">
              <img src={mock1Img} className="w-full h-full object-cover mix-blend-overlay" alt="Background" />
           </div>
           
           <h3 className="text-4xl md:text-5xl font-display font-black leading-tight mb-4 z-10 relative">
             Siap Memulai Petualangan?
           </h3>
           <p className="text-white/80 text-lg mb-8 z-10 relative max-w-md">
             Bergabung dengan ribuan traveler lainnya dan wujudkan rencana liburanmu sekarang.
           </p>
           <Link to="/auth" className="inline-flex w-fit items-center gap-2 bg-white text-brand-red px-8 py-4 rounded-full font-bold group-hover:scale-105 transition-transform z-10 relative">
              Buat Akun Gratis <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
           </Link>
           <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-white/20 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-1000" />
        </motion.div>

        {/* Stats combined (1 col) */}
        <motion.div 
          variants={cardVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
          className="lg:col-span-1 lg:row-span-1 bg-brand-blue rounded-[32px] p-8 md:p-12 flex flex-col justify-center text-white relative overflow-hidden group hover:scale-[0.98] transition-transform duration-500 cursor-default"
        >
          <div className="absolute inset-0 pattern-dots opacity-20 pointer-events-none group-hover:opacity-40 transition-opacity duration-500" />
          
          <div className="mb-10 group-hover:-translate-y-2 transition-transform duration-500">
            <div className="text-5xl md:text-6xl font-display font-black mb-1">500+</div>
            <div className="text-sm font-bold text-white/80 uppercase tracking-widest">Destinasi Unik</div>
          </div>
          
          <div className="group-hover:translate-y-2 transition-transform duration-500">
            <div className="text-5xl md:text-6xl font-display font-black mb-1">1.2k</div>
            <div className="text-sm font-bold text-white/80 uppercase tracking-widest">Itinerary Aktif</div>
          </div>
        </motion.div>

      </div>
    </div>
  )
}


