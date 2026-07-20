import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { fetchPOIs } from '@/lib/api/poi'
import borobudurImg from '../assets/images/borobudur.webp'
import avatarBudi from '../assets/images/avatar-budi.webp'
import avatarSiti from '../assets/images/avatar-siti.webp'
import avatarAgus from '../assets/images/avatar-agus.webp'

import { handleImageError } from '@/lib/imageFallback'

const cardVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6 } }
}

const FALLBACK_HERO_IMAGES = [
  'https://klncaeynmhvbiolugbft.supabase.co/storage/v1/object/public/pois/10100000-0000-0000-0000-000000000001.jpg',
  'https://klncaeynmhvbiolugbft.supabase.co/storage/v1/object/public/pois/10100000-0000-0000-0000-000000000003.jpg',
  'https://klncaeynmhvbiolugbft.supabase.co/storage/v1/object/public/pois/10100000-0000-0000-0000-000000000004.jpg',
  'https://klncaeynmhvbiolugbft.supabase.co/storage/v1/object/public/pois/10100000-0000-0000-0000-000000000008.jpg',
  'https://klncaeynmhvbiolugbft.supabase.co/storage/v1/object/public/pois/10100000-0000-0000-0000-000000000010.jpg',
]

export function HomePage() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [windowHeight, setWindowHeight] = useState(window.innerHeight)
  const { scrollY } = useScroll()

  const px = useTransform(scrollY, [0, 450], [0, 32])
  const pt = useTransform(scrollY, [0, 450], [0, 32])
  const borderRadius = useTransform(scrollY, [0, 450], [0, 32])
  const height = useTransform(scrollY, [0, 450], [windowHeight, 550])
  const textOpacity = useTransform(scrollY, [150, 350], [0, 1])

  const [heroImages, setHeroImages] = useState<string[]>(FALLBACK_HERO_IMAGES)

  useEffect(() => {
    fetchPOIs().then((pois) => {
      if (pois && pois.length > 0) {
        const covers = pois.filter(p => p.cover_image_url).slice(0, 5).map(p => p.cover_image_url!)
        if (covers.length > 0) {
          setHeroImages(covers)
        }
      }
    }).catch(() => {
      // ignore, keep FALLBACK_HERO_IMAGES
    })
  }, [])

  useEffect(() => {
    const handleResize = () => setWindowHeight(window.innerHeight)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    if (heroImages.length === 0) return
    const timer = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % heroImages.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [heroImages.length])

  return (
    <div className="w-full min-h-screen noise-overlay flex flex-col">
      
      {}
      <div className="relative w-full h-[140vh] pointer-events-none z-10">
        <div className="sticky top-0 w-full h-screen flex items-start justify-center overflow-hidden">
          <motion.div
            style={{
              paddingLeft: px,
              paddingRight: px,
              paddingTop: pt,
              width: '100%',
              maxWidth: '1920px',
            }}
            className="w-full flex flex-col justify-start"
          >
            <motion.div
              style={{
                height,
                borderRadius,
              }}
              className="w-full relative overflow-hidden flex flex-col justify-end group shadow-sm pointer-events-auto"
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentImageIndex}
                  src={heroImages[currentImageIndex]}
                  referrerPolicy="no-referrer"
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.5 }}
                  className="absolute inset-0 w-full h-full object-cover"
                  alt="Hero Background"
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-black/50 transition-opacity duration-500" />
              
              <div className="relative z-10 text-white p-8 md:p-12 pb-16 md:pb-24">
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

            {}
            <motion.div
              style={{ opacity: textOpacity }}
              className="w-full text-center mt-20 md:mt-24 px-6 pointer-events-auto"
            >
              <h2 className="text-3xl md:text-5xl font-display font-black tracking-tight text-text-primary mb-4">
                Satu Platform, Segudang Kemudahan
              </h2>
              <p className="text-text-secondary font-medium text-lg md:text-xl max-w-2xl mx-auto">
                Temukan cara baru menjelajahi destinasi impianmu dengan teknologi spatial interaktif dan AI itinerary builder.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {}
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 pb-16 flex flex-col gap-5 sm:gap-8 relative z-20">
        
        {}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 sm:gap-8">
          {}
          <Link to="/explore" className="block md:col-span-1">
            <motion.div 
              variants={cardVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
              className="h-full min-h-[350px] bg-accent-yellow text-black rounded-[32px] p-8 md:p-10 relative flex flex-col group overflow-hidden hover:scale-[0.98] transition-transform duration-500 cursor-pointer"
            >
              <div className="absolute inset-0 bg-topography opacity-20 pointer-events-none mix-blend-overlay" />
              <h3 className="text-3xl font-display font-black leading-tight z-10 relative">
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
              <div className="absolute top-8 right-8 w-12 h-12 bg-black text-white rounded-full flex items-center justify-center group-hover:scale-110 group-hover:-rotate-12 transition-transform duration-500 z-10">
                <span className="material-symbols-outlined text-[24px]">arrow_outward</span>
              </div>
            </motion.div>
          </Link>

          {}
          <Link to="/itinerary" className="block md:col-span-2">
            <motion.div 
              variants={cardVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
              className="h-full min-h-[350px] bg-surface-card border border-border rounded-[32px] p-8 md:p-10 relative flex flex-col group overflow-hidden hover:shadow-xl hover:border-brand-blue/30 transition-all duration-500 cursor-pointer"
            >
              <div className="absolute inset-0 pattern-grid opacity-[0.25] pointer-events-none" />
              <h3 className="text-3xl font-display font-black text-text-primary leading-tight z-10 relative">
                Itinerary<br/>Builder
              </h3>
              <p className="text-text-secondary font-medium mt-3 z-10 relative max-w-[200px]">
                Susun rencana perjalanan dengan timeline intuitif.
              </p>
              <div className="mt-auto relative z-10 space-y-3 pt-8 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                <div className="bg-surface-secondary rounded-2xl p-4 flex items-center gap-3 shadow-sm relative z-10 border border-border">
                  <div className="w-10 h-10 rounded-xl bg-accent-orange/10 text-accent-orange flex items-center justify-center font-bold text-sm">08:00</div>
                  <div className="h-3 bg-border rounded-full w-2/3" />
                </div>
                <div className="bg-surface-secondary rounded-2xl p-4 flex items-center gap-3 shadow-sm ml-6 relative z-10 border border-border">
                  <div className="w-10 h-10 rounded-xl bg-brand-red/10 text-brand-red flex items-center justify-center font-bold text-sm">10:30</div>
                  <div className="h-3 bg-border rounded-full w-1/2" />
                </div>
                
                <div className="absolute -right-4 -top-8 bg-brand-blue text-white px-4 py-2 rounded-full font-bold text-xs shadow-2xl border-2 border-white animate-float z-20 flex items-center gap-1 rotate-12">
                  <span className="material-symbols-outlined text-[14px]">notifications_active</span> Rute Optimal!
                </div>
              </div>
              <div className="absolute top-8 right-8 w-12 h-12 bg-surface-secondary text-brand-blue rounded-full flex items-center justify-center group-hover:bg-brand-blue group-hover:text-white group-hover:scale-110 group-hover:rotate-12 transition-all duration-500 shadow-sm border border-border">
                <span className="material-symbols-outlined text-[24px]">arrow_outward</span>
              </div>
            </motion.div>
          </Link>

          {}
          <motion.div 
            variants={cardVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
            className="md:col-span-1 min-h-[350px] rounded-[32px] overflow-hidden relative group hover:scale-[0.98] transition-transform duration-500 cursor-pointer"
          >
            <img src={borobudurImg} alt="Visual" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
          </motion.div>
        </div>

        {}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 sm:gap-8">
          {}
          <motion.div 
            variants={cardVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
            className="md:col-span-1 h-full min-h-[350px] bg-accent-orange rounded-[32px] p-8 md:p-10 relative flex flex-col group hover:shadow-lg transition-all duration-500 cursor-default overflow-hidden"
          >
            <div className="absolute inset-0 pattern-topography-contour opacity-[0.4] pointer-events-none mix-blend-overlay" />
            <h3 className="text-3xl font-display font-black text-white leading-tight group-hover:text-brand-blue transition-colors duration-300 z-10 relative">
              Local<br/>Community
            </h3>
            <p className="text-white/90 font-medium mt-3 max-w-[200px] z-10 relative">
              Bagikan momen, ulasan, dan template itinerary.
            </p>
            <div className="mt-auto pt-8 flex items-end">
              <div className="flex -space-x-4 z-10 shrink-0 group-hover:space-x-1 transition-all duration-500">
                <img src={avatarBudi} className="w-16 h-16 rounded-full border-4 border-accent-orange shadow-md object-cover hover:z-20 hover:scale-110 transition-transform" alt="User Budi" />
                <img src={avatarSiti} className="w-16 h-16 rounded-full border-4 border-accent-orange shadow-md object-cover hover:z-20 hover:scale-110 transition-transform" alt="User Siti" />
                <img src={avatarAgus} className="w-16 h-16 rounded-full border-4 border-accent-orange shadow-md object-cover hover:z-20 hover:scale-110 transition-transform" alt="User Agus" />
                <div className="w-16 h-16 rounded-full border-4 border-accent-orange shadow-md bg-brand-red flex items-center justify-center font-bold text-white text-lg hover:z-20 hover:scale-110 transition-transform">
                  +99
                </div>
              </div>
            </div>
          </motion.div>

          {}
          <motion.div 
            variants={cardVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
            className="md:col-span-2 min-h-[350px] bg-brand-red rounded-[32px] p-8 md:p-12 flex flex-col justify-center text-white relative overflow-hidden group hover:scale-[0.99] transition-transform duration-500 cursor-pointer"
          >
             <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-20 group-hover:opacity-40 transition-opacity duration-700 pointer-events-none">
                <img src={FALLBACK_HERO_IMAGES[1]} className="w-full h-full object-cover mix-blend-overlay" alt="Background" />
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

          {}
          <motion.div 
            variants={cardVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
            className="md:col-span-1 min-h-[350px] bg-brand-blue rounded-[32px] p-8 md:p-12 flex flex-col justify-center text-white relative overflow-hidden group hover:scale-[0.98] transition-transform duration-500 cursor-default"
          >
            <div className="absolute inset-0 pattern-dots opacity-20 pointer-events-none group-hover:opacity-40 transition-opacity duration-500" />
            
            <div className="mb-8 group-hover:-translate-y-2 transition-transform duration-500">
              <div className="text-5xl md:text-6xl font-display font-black mb-1">1.2k</div>
              <div className="text-sm font-bold text-white/80 uppercase tracking-widest">Itinerary Aktif</div>
            </div>
            
            <div className="mt-auto relative w-full overflow-hidden flex items-center border-t border-white/20 pt-6">
              <div className="flex animate-marquee whitespace-nowrap opacity-80">
                <span className="text-2xl font-display font-black mx-4">JAKARTA</span>
                <span className="text-xl mx-2">•</span>
                <span className="text-2xl font-display font-black mx-4">YOGYAKARTA</span>
                <span className="text-xl mx-2">•</span>
                <span className="text-2xl font-display font-black mx-4">BALI</span>
                <span className="text-xl mx-2">•</span>
                <span className="text-2xl font-display font-black mx-4">BANDUNG</span>
                <span className="text-xl mx-2">•</span>
                <span className="text-2xl font-display font-black mx-4">SURABAYA</span>
                <span className="text-xl mx-2">•</span>
                <span className="text-2xl font-display font-black mx-4">JAKARTA</span>
                <span className="text-xl mx-2">•</span>
                <span className="text-2xl font-display font-black mx-4">YOGYAKARTA</span>
                <span className="text-xl mx-2">•</span>
                <span className="text-2xl font-display font-black mx-4">BALI</span>
                <span className="text-xl mx-2">•</span>
                <span className="text-2xl font-display font-black mx-4">BANDUNG</span>
                <span className="text-xl mx-2">•</span>
                <span className="text-2xl font-display font-black mx-4">SURABAYA</span>
                <span className="text-xl mx-2">•</span>
              </div>
            </div>
          </motion.div>
        </div>

        {}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
          {}
          <motion.div 
            variants={cardVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
            className="md:col-span-1 min-h-[400px] rounded-[32px] overflow-hidden relative group hover:scale-[0.99] transition-transform duration-500 cursor-pointer"
          >
            <img src="https://klncaeynmhvbiolugbft.supabase.co/storage/v1/object/public/pois/10100000-0000-0000-0000-000000000003.jpg" alt="Artikel Perjalanan" referrerPolicy="no-referrer" onError={handleImageError} className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="absolute inset-0 p-8 md:p-10 flex flex-col justify-end">
              <span className="inline-block px-3 py-1 bg-brand-red text-white text-[10px] font-bold tracking-widest uppercase rounded mb-3 w-fit shadow-sm">CERITA KOMUNITAS</span>
              <h3 className="text-3xl md:text-4xl font-display font-black text-white leading-tight mb-3 drop-shadow-sm">
                Temukan Inspirasi <br/> dari Sesama Traveler
              </h3>
              <p className="text-white/90 font-medium max-w-lg mb-6">
                Baca review, panduan lokal, dan kisah menarik. Sematkan langsung rencana itinerary-mu ke dalam artikel!
              </p>
              <div className="flex items-center gap-3">
                <img src={avatarSiti} className="w-10 h-10 rounded-full border-2 border-white object-cover shadow-sm" alt="Author" />
                <div className="text-sm">
                  <div className="text-white font-bold drop-shadow-sm">Siti Aminah</div>
                  <div className="text-white/80 font-medium text-xs">3 hari yang lalu</div>
                </div>
              </div>
            </div>
          </motion.div>

          {}
          <motion.div 
            variants={cardVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
            className="md:col-span-1 min-h-[400px] bg-mesh-gradient rounded-[32px] p-8 md:p-10 flex flex-col justify-between relative group hover:shadow-xl transition-all duration-500 cursor-default overflow-hidden text-white border border-white/10"
          >
            <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:opacity-40 transition-opacity">
              <span className="material-symbols-outlined text-[100px] text-white">auto_awesome</span>
            </div>
            <h3 className="text-3xl font-display font-black leading-tight">
              AI Trip<br/>Planner
            </h3>
            <p className="text-white/80 font-medium mt-3 relative z-10 max-w-[200px]">
              Biarkan AI menyusun rute terbaik berdasarkan preferensimu.
            </p>
            <div className="mt-auto relative z-10 space-y-2 pt-6">
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/20 text-xs font-bold flex items-center gap-2 shadow-sm">
                <span className="material-symbols-outlined text-accent-yellow text-[16px]">restaurant</span> Wisata Kuliner
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/20 text-xs font-bold flex items-center gap-2 shadow-sm ml-4">
                <span className="material-symbols-outlined text-white text-[16px]">account_balance</span> Sejarah & Budaya
              </div>
              <div className="bg-white text-brand-blue rounded-xl p-3 font-bold text-xs flex items-center justify-between shadow-lg mt-4 cursor-pointer hover:bg-white/90 transition-colors">
                Generate Itinerary <span className="material-symbols-outlined text-[16px]">magic_button</span>
              </div>
            </div>
          </motion.div>
        </div>

        {}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 sm:gap-8">
          {}
          <motion.div 
            variants={cardVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
            className="lg:col-span-3 min-h-[350px] bg-brand-blue rounded-[32px] overflow-hidden relative flex flex-col justify-center group hover:scale-[0.99] transition-transform duration-500 cursor-pointer"
          >
            <img src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=800&auto=format&fit=crop" alt="Usaha Lokal" className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-40 group-hover:opacity-50 transition-opacity duration-700" />
            <div className="relative z-10 p-8 md:p-12 text-white">
              <h3 className="text-4xl md:text-5xl font-display font-black leading-tight mb-4 drop-shadow-sm">
                Punya Usaha Lokal?
              </h3>
              <p className="text-white/90 text-lg mb-8 max-w-md font-medium drop-shadow-sm">
                Daftarkan penginapan, restoran, atau jasa rentalmu dan jangkau ribuan traveler secara langsung.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/auth" className="bg-white text-brand-blue px-6 py-3 rounded-full font-bold flex items-center gap-2 hover:scale-105 transition-transform shadow-md">
                  <span className="material-symbols-outlined text-[20px]">storefront</span>
                  Daftar Listing
                </Link>
                <Link to="/auth" className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-6 py-3 rounded-full font-bold flex items-center gap-2 hover:bg-white/20 transition-colors shadow-sm">
                  <span className="material-symbols-outlined text-[20px]">directions_bus</span>
                  Info Transum LG
                </Link>
              </div>
            </div>
          </motion.div>

          {/* Utilities: PDF & Maps (1 col) */}
          <motion.div 
            variants={cardVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
            className="lg:col-span-1 min-h-[350px] bg-surface-card border border-border rounded-[32px] p-8 md:p-10 flex flex-col justify-between group overflow-hidden relative hover:scale-[0.98] transition-transform duration-500 cursor-default"
          >
            <div className="absolute inset-0 pattern-dots opacity-[0.25] pointer-events-none" />
            <div className="relative z-10">
              <h3 className="text-2xl font-display font-black text-text-primary leading-tight mb-2 group-hover:text-brand-red transition-colors duration-300">
                Bawa Tanpa<br/>Koneksi
              </h3>
              <p className="text-text-secondary text-sm font-medium">
                Export ke PDF atau buka rute di Google Maps untuk navigasi offline yang mulus.
              </p>
            </div>
            
            <div className="relative z-10 flex flex-col gap-3 mt-8">
              <div className="bg-surface-card border border-border p-4 rounded-2xl flex items-center gap-4 shadow-sm hover:border-brand-red/50 hover:text-brand-red transition-colors cursor-pointer group/pdf">
                <span className="material-symbols-outlined text-brand-red text-[28px] group-hover/pdf:scale-110 transition-transform">picture_as_pdf</span>
                <span className="font-bold text-sm text-text-primary group-hover/pdf:text-brand-red">Export PDF Itinerary</span>
              </div>
              <div className="bg-surface-card border border-border p-4 rounded-2xl flex items-center gap-4 shadow-sm hover:border-accent-yellow/50 hover:text-accent-yellow transition-colors cursor-pointer group/map">
                <span className="material-symbols-outlined text-accent-yellow text-[28px] group-hover/map:scale-110 transition-transform">map</span>
                <span className="font-bold text-sm text-text-primary group-hover/map:text-accent-yellow">Buka Rute G-Maps</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
