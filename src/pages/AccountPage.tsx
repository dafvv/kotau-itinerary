import { useState, useEffect } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { fetchItineraries } from '@/lib/api/itinerary'
import { fetchSavedPOIs } from '@/lib/api/saved'
import { POI_CATEGORY_LABELS } from '@/types/poi'
import type { POIMarker } from '@/types/poi'
import { handleImageError } from '@/lib/imageFallback'

type AccountTab = 'itinerary' | 'disimpan' | 'artikel' | 'pengaturan'

function SavedPOIDetailModal({
  poi,
  onClose,
}: {
  poi: POIMarker
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 pointer-events-auto">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-surface-card border border-border rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-300">
        <div className="relative h-48 bg-surface-secondary">
          {poi.cover_image_url ? (
            <img
              src={poi.cover_image_url}
              alt={poi.name}
              referrerPolicy="no-referrer"
              onError={handleImageError}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-text-muted">
              <span className="material-symbols-outlined text-[64px]">landscape</span>
            </div>
          )}
          <span className="absolute top-3 left-3 px-2.5 py-1 bg-black/50 backdrop-blur text-white text-[10px] font-bold uppercase tracking-wider rounded-full">
            {POI_CATEGORY_LABELS[poi.category]}
          </span>
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 backdrop-blur text-white flex items-center justify-center hover:bg-black/70 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="p-5">
          <div className="flex items-start justify-between gap-3 mb-3">
            <h2 className="font-display font-black text-xl text-text-primary leading-tight">{poi.name}</h2>
            {poi.rating !== null && (
              <div className="flex items-center gap-1 shrink-0 mt-0.5">
                <span className="material-symbols-outlined text-[16px] text-accent-yellow" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="font-bold text-sm text-text-primary">{poi.rating.toFixed(1)}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-text-secondary mb-4">
            <span className="material-symbols-outlined text-[14px]">location_on</span>
            <span>Yogyakarta, Indonesia</span>
          </div>

          <div className="flex gap-3">
            <Link
              to={`/listing?id=${poi.id}`}
              className="flex-1 py-2.5 bg-brand-blue text-white rounded-full font-bold text-sm text-center hover:bg-brand-blue/90 transition-colors"
            >
              Lihat Detail Lengkap
            </Link>
            <button
              onClick={onClose}
              className="px-4 py-2.5 border border-border rounded-full font-bold text-sm text-text-secondary hover:bg-surface-secondary transition-colors cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function AccountPage() {
  const { profile, isAuthenticated, logout, upgradeToLC, upgradeToLG } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const { data: userItineraries = [], isLoading: isItinLoading } = useQuery({
    queryKey: ['itineraries'],
    queryFn: fetchItineraries,
    enabled: isAuthenticated
  })

  const initialTab: AccountTab = (location.state as any)?.tab ?? 'itinerary'
  const [activeTab, setActiveTab] = useState<AccountTab>(initialTab)
  const [selectedPOI, setSelectedPOI] = useState<POIMarker | null>(null)
  const [showLCModal, setShowLCModal] = useState(false)
  const [showLGModal, setShowLGModal] = useState(false)

  // LC upgrade form state
  const [lcBusinessName, setLcBusinessName] = useState('')
  const [lcCategory, setLcCategory] = useState('culinary')
  const [lcAddress, setLcAddress] = useState('')
  const [lcPhone, setLcPhone] = useState('')
  const [lcTos, setLcTos] = useState(false)

  // Persistent settings state variables
  const [emailNotif, setEmailNotif] = useState(() => {
    const saved = localStorage.getItem('kotau_settings')
    return saved ? JSON.parse(saved).emailNotif ?? true : true
  })
  const [guideUpdates, setGuideUpdates] = useState(() => {
    const saved = localStorage.getItem('kotau_settings')
    return saved ? JSON.parse(saved).guideUpdates ?? false : false
  })
  const [publicLocation, setPublicLocation] = useState(() => {
    const saved = localStorage.getItem('kotau_settings')
    return saved ? JSON.parse(saved).publicLocation ?? true : true
  })

  const updateSetting = (key: string, val: boolean) => {
    const saved = localStorage.getItem('kotau_settings')
    const current = saved ? JSON.parse(saved) : {}
    const updated = { ...current, [key]: val }
    localStorage.setItem('kotau_settings', JSON.stringify(updated))
  }

  useEffect(() => {
    const tab = (location.state as any)?.tab
    if (tab) setActiveTab(tab)
  }, [location.state])

  const { data: savedListings = [] } = useQuery({
    queryKey: ['saved-pois'],
    queryFn: fetchSavedPOIs,
    enabled: isAuthenticated,
  })

  if (!isAuthenticated) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4">
        <h2 className="font-display font-black text-2xl text-text-primary mb-4">Akses Ditolak</h2>
        <p className="text-text-secondary mb-6">Silakan login untuk melihat akun Anda.</p>
        <Link to="/auth" className="px-6 py-2 bg-brand-blue text-white font-bold rounded-full">Login</Link>
      </div>
    )
  }

  const roleLabels: Record<string, string> = {
    traveler: 'Traveler',
    lc: 'Mitra Lokal (LC)',
    lg: 'Instansi Pemerintah (LG)',
  }

  const tabs: { id: AccountTab; label: string; icon: string }[] = [
    { id: 'itinerary', label: 'Itinerary', icon: 'route' },
    { id: 'disimpan',  label: 'Disimpan',  icon: 'bookmark' },
    { id: 'artikel',   label: 'Artikel',   icon: 'article' },
    { id: 'pengaturan', label: 'Pengaturan', icon: 'settings' }
  ]

  const handleClearSearchHistory = () => {
    localStorage.removeItem('kotau_search_history')
    alert('Riwayat pencarian berhasil dibersihkan!')
  }

  const handleDemoReset = async () => {
    if (confirm('Apakah Anda yakin ingin mereset semua data demo, custom POI, dan keluar dari akun ini?')) {
      localStorage.removeItem('kotau_custom_pois')
      localStorage.removeItem('kotau_settings')
      localStorage.removeItem('kotau_search_history')
      await logout()
      alert('Semua data demo berhasil di-reset!')
    }
  }

  return (
    <div className="w-full h-full overflow-y-auto bg-surface pb-24 md:pb-8">

      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="absolute top-6 left-4 z-20 w-10 h-10 rounded-full bg-surface-card/80 backdrop-blur-xl border border-border shadow-sm flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-surface-secondary transition-all duration-200 cursor-pointer"
        aria-label="Kembali"
      >
        <span className="material-symbols-outlined text-[20px]">arrow_back</span>
      </button>

      {/* POI Detail Modal */}
      {selectedPOI && (
        <SavedPOIDetailModal poi={selectedPOI} onClose={() => setSelectedPOI(null)} />
      )}

      {/* LC Upgrade Modal */}
      {showLCModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 pointer-events-auto">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setShowLCModal(false)} />
          <div className="relative w-full max-w-lg bg-surface-card border border-border rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-300 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-black text-xl text-text-primary">Registrasi Mitra Lokal (LC)</h2>
              <button onClick={() => setShowLCModal(false)} className="w-8 h-8 rounded-full bg-surface-secondary flex items-center justify-center hover:bg-border transition-colors cursor-pointer">
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            
            <form onSubmit={(e) => {
              e.preventDefault()
              if (!lcTos) return
              upgradeToLC(lcBusinessName, lcCategory, lcAddress, lcPhone)
              setShowLCModal(false)
              alert('Akun Anda berhasil ditingkatkan ke Mitra Lokal!')
            }} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-text-primary">Nama Usaha / Komunitas</label>
                <input required type="text" value={lcBusinessName} onChange={e => setLcBusinessName(e.target.value)} placeholder="Contoh: Bakpia Pathok 25" className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-text-primary">Kategori Bisnis</label>
                <select value={lcCategory} onChange={e => setLcCategory(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue">
                  <option value="culinary">Kuliner</option>
                  <option value="accommodation">Akomodasi / Hotel</option>
                  <option value="rental">Rental Kendaraan</option>
                  <option value="shopping">Oleh-oleh / Kerajinan</option>
                  <option value="activity">Tur / Atraksi Wisata</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-text-primary">Alamat Fisik Lengkap</label>
                <textarea required value={lcAddress} onChange={e => setLcAddress(e.target.value)} placeholder="Alamat lengkap usaha Anda di Yogyakarta..." rows={2} className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-text-primary">Nomor WhatsApp / Kontak Bisnis</label>
                <input required type="tel" value={lcPhone} onChange={e => setLcPhone(e.target.value)} placeholder="Contoh: 08123456789" className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue" />
              </div>
              <label className="flex items-start gap-2.5 pt-2 cursor-pointer">
                <input required type="checkbox" checked={lcTos} onChange={e => setLcTos(e.target.checked)} className="mt-0.5 rounded border-border text-brand-blue focus:ring-brand-blue/20" />
                <span className="text-xs text-text-secondary leading-relaxed">
                  Saya menyetujui Ketentuan Layanan Mitra Lokal KotaU dan bersedia menyajikan informasi yang akurat serta bertanggung jawab.
                </span>
              </label>
              <div className="pt-4 flex justify-end gap-2 border-t border-border/50">
                <button type="button" onClick={() => setShowLCModal(false)} className="px-5 py-2.5 border border-border rounded-full font-bold text-xs text-text-secondary hover:bg-surface-secondary">Batal</button>
                <button type="submit" disabled={!lcTos} className="px-6 py-2.5 bg-brand-blue text-white rounded-full font-bold text-xs hover:bg-brand-blue/90 disabled:opacity-50">Daftar Sekarang</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* LG Upgrade Modal */}
      {showLGModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 pointer-events-auto">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setShowLGModal(false)} />
          <div className="relative w-full max-w-md bg-surface-card border border-border rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-300 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-black text-xl text-text-primary">Registrasi Instansi Pemerintah (LG)</h2>
              <button onClick={() => setShowLGModal(false)} className="w-8 h-8 rounded-full bg-surface-secondary flex items-center justify-center hover:bg-border transition-colors cursor-pointer">
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="p-4 bg-surface-secondary rounded-xl border border-border">
                <h3 className="text-sm font-bold text-text-primary flex items-center gap-1.5 mb-2">
                  <span className="material-symbols-outlined text-brand-red text-[18px]">info</span>
                  Prosedur Resmi LG
                </h3>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Akun Instansi Pemerintah Daerah dikhususkan bagi Dinas Pariwisata atau Dinas Perhubungan. 
                  Untuk memverifikasi instansi Anda, silakan hubungi tim pengembang di <strong>gov-support@kotau.id</strong> dengan menyertakan Surat Tugas Resmi.
                </p>
              </div>

              {/* JURY bypass button */}
              <div className="p-4 bg-brand-red/5 rounded-xl border border-brand-red/10 text-center">
                <h4 className="text-xs font-bold text-brand-red uppercase mb-1">Evaluasi / Uji Coba Juri</h4>
                <p className="text-[11px] text-text-secondary mb-3">Klik tombol bypass di bawah untuk langsung mencoba dashboard Pemerintah Daerah.</p>
                <button
                  type="button"
                  onClick={() => {
                    upgradeToLG()
                    setShowLGModal(false)
                    alert('Bypass Berhasil! Akun Anda kini bertipe Pemerintah Daerah (LG).')
                  }}
                  className="w-full py-2 bg-brand-red text-white font-bold rounded-lg text-xs hover:bg-brand-red/90 transition-transform active:scale-95 cursor-pointer"
                >
                  Upgrade Instan ke LG (Demo)
                </button>
              </div>

              <div className="pt-4 flex justify-end border-t border-border/50">
                <button type="button" onClick={() => setShowLGModal(false)} className="px-5 py-2.5 border border-border rounded-full font-bold text-xs text-text-secondary hover:bg-surface-secondary">Tutup</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header Banner */}
      <div className="relative bg-surface-secondary/50 border-b border-border pt-32 pb-16 px-6 md:px-12">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-brand-blue/10 text-brand-blue flex items-center justify-center font-bold font-display text-3xl border-2 border-surface shadow-md uppercase">
              {profile?.username?.charAt(0) || 'U'}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display font-black text-2xl md:text-3xl text-text-primary leading-none">
                  {profile?.full_name || 'Traveler'}
                </h1>
                <span className="px-2.5 py-0.5 bg-surface border border-border rounded-full text-[10px] font-bold text-text-secondary uppercase tracking-wider">
                  {roleLabels[profile?.category || 'traveler']}
                </span>
              </div>
              <p className="text-text-secondary text-sm mt-1">@{profile?.username || 'traveler'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bento Container upgrade / status info */}
      <div className="px-6 md:px-12 max-w-5xl mx-auto mt-8">
        {profile?.category === 'traveler' ? (
          <div className="bg-surface-card border border-border rounded-3xl p-6 shadow-sm flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div>
              <h2 className="font-display font-black text-lg text-text-primary">Ingin Berkontribusi untuk Kota Anda?</h2>
              <p className="text-xs text-text-secondary mt-1 max-w-xl">
                Tingkatkan akun Anda menjadi Mitra Lokal untuk mempromosikan tempat usaha Anda, atau hubungi pengembang untuk akun Instansi Pemerintah agar dapat mengatur rute transportasi resmi.
              </p>
            </div>
            <div className="flex gap-2.5 w-full lg:w-auto shrink-0">
              <button 
                onClick={() => setShowLCModal(true)}
                className="flex-1 lg:flex-none px-5 py-2.5 bg-brand-blue text-white rounded-full font-bold text-xs hover:bg-brand-blue/90 transition-transform active:scale-95 cursor-pointer"
              >
                Daftar Mitra Lokal
              </button>
              <button 
                onClick={() => setShowLGModal(true)}
                className="flex-1 lg:flex-none px-5 py-2.5 border border-border rounded-full font-bold text-xs text-text-secondary hover:bg-surface-secondary transition-transform active:scale-95 cursor-pointer"
              >
                Ajukan Akun Instansi
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-surface-card border border-border rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-full ${profile?.category === 'lc' ? 'bg-brand-blue/10 text-brand-blue' : 'bg-brand-red/10 text-brand-red'} flex items-center justify-center shrink-0`}>
                <span className="material-symbols-outlined text-[24px]">
                  {profile?.category === 'lc' ? 'storefront' : 'account_balance'}
                </span>
              </div>
              <div>
                <h3 className="font-bold text-text-primary">
                  Anda terdaftar sebagai {profile?.category === 'lc' ? 'Mitra Lokal (Local Community)' : 'Instansi Pemerintah (Local Government)'}
                </h3>
                <p className="text-xs text-text-secondary mt-0.5">
                  Gunakan dashboard khusus Anda untuk mengelola konten resmi, listing, landmark, atau rute transportasi.
                </p>
              </div>
            </div>
            <Link
              to={profile?.category === 'lc' ? '/dashboard-lc' : '/dashboard-lg'}
              className={`shrink-0 px-6 py-2.5 ${profile?.category === 'lc' ? 'bg-brand-blue hover:bg-brand-blue/90' : 'bg-brand-red hover:bg-brand-red/90'} text-white rounded-full font-bold text-xs transition-colors`}
            >
              Buka Dashboard Kontributor
            </Link>
          </div>
        )}
      </div>

      {/* Tabs list */}
      <div className="sticky top-0 z-10 mt-16 bg-surface border-b border-border px-6 md:px-12">
        <div className="max-w-5xl mx-auto flex items-center gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id)
                navigate('.', { state: { tab: tab.id }, replace: true })
              }}
              className={`
                flex items-center gap-2 px-4 py-3 text-sm font-bold border-b-2 transition-all duration-200 cursor-pointer
                ${activeTab === tab.id
                  ? 'border-brand-blue text-brand-blue'
                  : 'border-transparent text-text-secondary hover:text-text-primary hover:border-border'
                }
              `}
            >
              <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Conditional rendering for Tab Sections */}
      <div className="px-6 md:px-12 max-w-5xl mx-auto pt-8 flex flex-col gap-12">

        {/* Itinerary Tab */}
        {activeTab === 'itinerary' && (
          <section id="itinerary">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-black text-xl text-text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-brand-blue">route</span>
                Itinerary Saya
              </h2>
              <Link to="/itinerary" className="text-sm font-bold text-brand-blue hover:underline">Buat Baru</Link>
            </div>
            {isItinLoading ? (
              <div className="p-8 text-center bg-surface-card border border-border rounded-2xl">
                <p className="text-text-secondary text-sm">Memuat itinerary...</p>
              </div>
            ) : userItineraries.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {userItineraries.map((itin) => (
                  <Link key={itin.id} to="/itinerary" className="block group">
                    <div className="bg-surface-card border border-border rounded-2xl p-4 shadow-sm group-hover:border-brand-blue/50 group-hover:shadow-md transition-all">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-text-primary group-hover:text-brand-blue transition-colors line-clamp-1">
                          {itin.title}
                        </h3>
                        <span className="text-xs font-bold text-text-secondary">{itin.duration_days || itin.days?.length || 1} Hari</span>
                      </div>
                      <p className="text-xs text-text-secondary">
                        {itin.visibility === 'collaborative' ? 'Kolaboratif' : itin.visibility === 'view_only' ? 'Publik' : 'Privat'}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center bg-surface-secondary/50 border border-border border-dashed rounded-2xl">
                <p className="text-text-secondary text-sm mb-3">Belum ada itinerary yang dibuat.</p>
                <Link to="/itinerary" className="inline-flex items-center gap-1.5 px-5 py-2 bg-brand-blue text-white font-bold text-xs rounded-full hover:bg-brand-blue/90 transition-colors">
                  <span className="material-symbols-outlined text-[16px]">add</span>
                  Buat Itinerary Sekarang
                </Link>
              </div>
            )}
          </section>
        )}

        {/* Saved Listings Tab */}
        {activeTab === 'disimpan' && (
          <section id="disimpan">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-black text-xl text-text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-accent-yellow">bookmark</span>
                Disimpan
              </h2>
            </div>
            {savedListings.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {savedListings.map((poi) => (
                  <button
                    key={poi.id}
                    onClick={() => setSelectedPOI(poi)}
                    className="text-left group cursor-pointer"
                  >
                    <div className="bg-surface-card border border-border rounded-2xl overflow-hidden shadow-sm group-hover:border-brand-blue/50 group-hover:shadow-md transition-all flex flex-col h-full">
                      <div className="h-24 w-full bg-surface-secondary relative">
                        {poi.cover_image_url ? (
                          <img
                            src={poi.cover_image_url}
                            alt={poi.name}
                            referrerPolicy="no-referrer"
                            onError={handleImageError}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-text-muted">
                            <span className="material-symbols-outlined">landscape</span>
                          </div>
                        )}
                        <span className="absolute top-2 left-2 px-2 py-0.5 bg-black/50 backdrop-blur text-white text-[9px] font-bold uppercase tracking-wider rounded">
                          {POI_CATEGORY_LABELS[poi.category]}
                        </span>
                      </div>
                      <div className="p-3 flex-1 flex flex-col justify-between">
                        <h3 className="font-bold text-sm text-text-primary group-hover:text-brand-blue transition-colors line-clamp-2">
                          {poi.name}
                        </h3>
                        <div className="flex items-center gap-1 mt-2 text-[10px] text-text-secondary">
                          <span className="material-symbols-outlined text-[12px] text-accent-yellow">star</span>
                          <span className="font-bold">{poi.rating}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center bg-surface-secondary/50 border border-border border-dashed rounded-2xl">
                <p className="text-text-secondary text-sm">Belum ada destinasi yang disimpan.</p>
              </div>
            )}
          </section>
        )}

        {/* My Articles Tab */}
        {activeTab === 'artikel' && (
          <section id="artikel">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-black text-xl text-text-primary flex items-center gap-2">
                <span className="material-symbols-outlined" style={{ color: '#22c55e' }}>article</span>
                Artikel Saya
              </h2>
              <Link to="/write-article" state={{ returnTo: '/account' }} className="text-sm font-bold text-brand-blue hover:underline">Tulis Baru</Link>
            </div>
            <div className="p-8 text-center bg-surface-secondary/50 border border-border border-dashed rounded-2xl">
              <p className="text-text-secondary text-sm">Belum ada artikel yang ditulis.</p>
            </div>
          </section>
        )}

        {/* NEW: Settings Section inside Account Page */}
        {activeTab === 'pengaturan' && (
          <section id="pengaturan" className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-black text-xl text-text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-text-secondary">settings</span>
                Pengaturan Akun & Aplikasi
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Notification card */}
              <div className="bg-surface-card border border-border rounded-2xl p-5 shadow-sm space-y-4">
                <h3 className="font-bold text-sm text-text-primary flex items-center gap-1.5 border-b border-border/50 pb-2">
                  <span className="material-symbols-outlined text-[18px]">notifications</span>
                  Notifikasi
                </h3>
                
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <p className="text-xs font-bold text-text-primary">Notifikasi Email</p>
                    <p className="text-[10px] text-text-secondary mt-0.5">Dapatkan rangkuman perjalanan mingguan.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={emailNotif}
                    onChange={(e) => {
                      setEmailNotif(e.target.checked)
                      updateSetting('emailNotif', e.target.checked)
                    }}
                    className="rounded border-border text-brand-blue focus:ring-brand-blue/20 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <p className="text-xs font-bold text-text-primary">Pembaruan Panduan Kota</p>
                    <p className="text-[10px] text-text-secondary mt-0.5">Dapatkan notifikasi jika ada rute resmi baru.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={guideUpdates}
                    onChange={(e) => {
                      setGuideUpdates(e.target.checked)
                      updateSetting('guideUpdates', e.target.checked)
                    }}
                    className="rounded border-border text-brand-blue focus:ring-brand-blue/20 cursor-pointer"
                  />
                </label>
              </div>

              {/* Privacy card */}
              <div className="bg-surface-card border border-border rounded-2xl p-5 shadow-sm space-y-4">
                <h3 className="font-bold text-sm text-text-primary flex items-center gap-1.5 border-b border-border/50 pb-2">
                  <span className="material-symbols-outlined text-[18px]">security</span>
                  Privasi & Data
                </h3>

                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <p className="text-xs font-bold text-text-primary">Bagikan Lokasi Publik</p>
                    <p className="text-[10px] text-text-secondary mt-0.5">Izinkan kontributor melihat kota asal Anda.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={publicLocation}
                    onChange={(e) => {
                      setPublicLocation(e.target.checked)
                      updateSetting('publicLocation', e.target.checked)
                    }}
                    className="rounded border-border text-brand-blue focus:ring-brand-blue/20 cursor-pointer"
                  />
                </label>

                <div className="pt-2">
                  <p className="text-xs font-bold text-text-primary mb-1">Riwayat Pencarian</p>
                  <button
                    onClick={handleClearSearchHistory}
                    className="px-3 py-1.5 border border-border hover:bg-surface-secondary text-text-secondary font-bold text-[10px] rounded-lg transition-colors cursor-pointer"
                  >
                    Hapus Riwayat
                  </button>
                </div>
              </div>

              {/* Demo Reset Card */}
              <div className="bg-surface-card border border-border rounded-2xl p-5 shadow-sm space-y-3 md:col-span-2">
                <h3 className="font-bold text-sm text-brand-red flex items-center gap-1.5 border-b border-border/50 pb-2">
                  <span className="material-symbols-outlined text-[18px]">restart_alt</span>
                  Demo Developer & Reset Data
                </h3>
                <p className="text-xs text-text-secondary">
                  Jika Anda ingin menguji coba pendaftaran ulang Mitra Lokal (LC) atau bypass Instansi Pemerintah (LG) kembali dari awal, gunakan tombol reset di bawah. Ini akan membersihkan cache memori lokal.
                </p>
                <button
                  onClick={handleDemoReset}
                  className="px-4 py-2 bg-brand-red/10 hover:bg-brand-red/20 text-brand-red font-bold text-xs rounded-lg transition-colors cursor-pointer border border-brand-red/20"
                >
                  Reset Semua Data & Kemitraan Demo
                </button>
              </div>
            </div>
          </section>
        )}

      </div>
    </div>
  )
}
