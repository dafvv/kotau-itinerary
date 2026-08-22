import { useState } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchTransportRoutes, createTransportRoute } from '@/lib/api/listings'
import { fetchArticles } from '@/lib/api/articles'
import { addCustomPOI } from '@/lib/api/poi'
import { POI_CATEGORY_LABELS } from '@/types/poi'
import { parsePostGISPoint } from '@/types/geo'
import { Link } from 'react-router-dom'
import { Box, Bus, CheckCircle, FileEdit, FileText, Image, Landmark, Lock, MapPin, Route, Ticket } from 'lucide-react'

type DashboardTab = 'transit' | 'landmarks' | 'articles'

export function DashboardLG() {
  const { isAuthenticated, profile } = useAuth()
  const queryClient = useQueryClient()
  
  const [activeTab, setActiveTab] = useState<DashboardTab>('transit')
  const [showForm, setShowForm] = useState(false)

  // ── Form States ──
  // Transit Route Form
  const [routeName, setRouteName] = useState('')
  const [transportType, setTransportType] = useState<'angkot' | 'bus' | 'train' | 'ferry' | 'other'>('bus')
  const [routeDescription, setRouteDescription] = useState('')
  const [routeFare, setRouteFare] = useState('')
  const [routeFrequency, setRouteFrequency] = useState('')
  const [routeStopsText, setRouteStopsText] = useState('') // Comma-separated stop names

  // Landmark Form
  const [landmarkName, setLandmarkName] = useState('')
  const [landmarkCategory, setLandmarkCategory] = useState<'destination' | 'culinary' | 'accommodation' | 'transport' | 'activity' | 'shopping' | 'rental'>('destination')
  const [landmarkCity, setLandmarkCity] = useState('Yogyakarta')
  const [landmarkAddress, setLandmarkAddress] = useState('')
  const [landmarkFee, setLandmarkFee] = useState('')
  const [landmarkDesc, setLandmarkDesc] = useState('')
  const [landmarkLat, setLandmarkLat] = useState('-7.8052')
  const [landmarkLng, setLandmarkLng] = useState('110.3647')
  const [landmarkCover, setLandmarkCover] = useState('')

  // ── Queries ──
  const { data: routes, isLoading: routesLoading } = useQuery({
    queryKey: ['transport-routes'],
    queryFn: fetchTransportRoutes,
    enabled: isAuthenticated && profile?.category === 'lg'
  })

  const { data: articles, isLoading: articlesLoading } = useQuery({
    queryKey: ['articles'],
    queryFn: fetchArticles,
    enabled: isAuthenticated && profile?.category === 'lg'
  })

  // Filter articles written by the LG user
  const lgArticles = articles?.filter((art: any) => art.author_id === profile?.id) || []

  // ── Mutations ──
  const transitMutation = useMutation({
    mutationFn: (payload: any) => createTransportRoute(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transport-routes'] })
      setShowForm(false)
      setRouteName('')
      setRouteDescription('')
      setRouteFare('')
      setRouteFrequency('')
      setRouteStopsText('')
      alert('Rute transportasi resmi berhasil ditambahkan!')
    }
  })

  const landmarkMutation = useMutation({
    mutationFn: (payload: any) => addCustomPOI(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pois'] })
      setShowForm(false)
      setLandmarkName('')
      setLandmarkCity('Yogyakarta')
      setLandmarkAddress('')
      setLandmarkFee('')
      setLandmarkDesc('')
      setLandmarkCover('')
      alert('Landmark Resmi berhasil disimpan ke peta!')
    }
  })

  // Access Protection
  if (!isAuthenticated || profile?.category !== 'lg') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[100dvh] text-center px-4 pt-24 pb-8 bg-neutral-50">
        <div className="w-14 h-14 rounded-none bg-error-bg border-2 border-neutral-900 flex items-center justify-center mb-4 shadow-hard-sm">
          <Lock className="text-error text-3xl" strokeWidth={2} />
        </div>
        <h2 className="font-display text-2xl font-bold text-neutral-900 mb-2 uppercase tracking-tight">Akses Ditolak</h2>
        <p className="text-neutral-600 text-xs max-w-sm">Halaman ini memerlukan otorisasi Instansi Pemerintah (Local Government).</p>
      </div>
    )
  }

  // ── Submit Handlers ──
  const handleTransitSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Parse stops
    const stops = routeStopsText.split(',').map((stopName, idx) => ({
      name: stopName.trim(),
      location: { type: 'Point' as const, coordinates: [110.364203 + idx * 0.005, -7.805284] },
      sequence: idx + 1
    })).filter(s => s.name.length > 0)

    const payload = {
      submitted_by: profile.id,
      route_name: routeName,
      transport_type: transportType,
      city: 'Yogyakarta',
      description: routeDescription || null,
      stops,
      fare_from: parseInt(routeFare) || null,
      fare_to: (parseInt(routeFare) ? parseInt(routeFare) + 3000 : null),
      frequency_minutes: parseInt(routeFrequency) || null,
      is_active: true,
      is_verified: true, // Auto-verified since it is added by LG!
    }
    transitMutation.mutate(payload)
  }

  const handleLandmarkSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const payload = {
      id: `poi-custom-${Date.now()}`,
      name: landmarkName,
      category: landmarkCategory,
      city: landmarkCity || 'Yogyakarta',
      address: landmarkAddress || null,
      entrance_fee: landmarkCategory === 'destination' ? (parseInt(landmarkFee) || 0) : null,
      location: { type: 'Point' as const, coordinates: [parseFloat(landmarkLng) || 110.364203, parseFloat(landmarkLat) || -7.805284] },
      rating: 5.0,
      cover_image_url: landmarkCover || null,
      description: landmarkDesc,
      is_official: true // Official landmark tag
    }
    landmarkMutation.mutate(payload)
  }

  return (
    <div className="w-full min-h-[100dvh] bg-neutral-50 pb-24 pt-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto flex flex-col gap-6">
        
        {/* Header Banner */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 bg-neutral-0 border-2 border-neutral-900 rounded-none shadow-hard-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Link to="/dashboard" className="text-xs font-black uppercase tracking-widest text-bauhaus-blue hover:text-bauhaus-red transition-colors flex items-center gap-1">
                ← Kembali
              </Link>
            </div>
            <h1 className="font-display font-bold text-2xl text-neutral-900 leading-tight flex items-center gap-2 uppercase tracking-tight">
              <Landmark className="text-primary-700 text-[28px]" strokeWidth={2} />
              Dashboard Pemerintah Daerah
            </h1>
            <p className="text-neutral-600 text-xs mt-0.5">Portal resmi kontributor instansi pemerintah kota.</p>
          </div>
          
          <button 
            onClick={() => setShowForm(!showForm)}
            className="h-[36px] px-4 bg-bauhaus-yellow hover:bg-bauhaus-yellow/90 text-neutral-900 border-2 border-neutral-900 rounded-none font-bold text-xs uppercase tracking-wider shadow-hard active:translate-x-[2px] active:translate-y-[2px] active:shadow-none flex items-center gap-1.5 cursor-pointer"
          >
            <Box className="text-[16px]" strokeWidth={2} />
            {showForm ? 'Batal' : activeTab === 'transit' ? 'Tambah Rute Resmi' : activeTab === 'landmarks' ? 'Tambah Landmark Resmi' : 'Tulis Pengumuman'}
          </button>
        </div>

        {/* Tab System */}
        <div className="flex border-2 border-neutral-900 bg-neutral-0 rounded-none p-1 shadow-hard-sm gap-1">
          <button
            onClick={() => { setActiveTab('transit'); setShowForm(false) }}
            className={`flex-1 py-2 rounded-none text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${activeTab === 'transit' ? 'bg-primary-700 text-neutral-0 shadow-hard-sm' : 'text-neutral-700 hover:bg-neutral-100:bg-neutral-800'}`}
          >
            <Route className="text-[16px]" strokeWidth={2} />
            Transportasi Resmi
          </button>
          
          <button
            onClick={() => { setActiveTab('landmarks'); setShowForm(false) }}
            className={`flex-1 py-2 rounded-none text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${activeTab === 'landmarks' ? 'bg-primary-700 text-neutral-0 shadow-hard-sm' : 'text-neutral-700 hover:bg-neutral-100:bg-neutral-800'}`}
          >
            <MapPin className="text-[16px]" strokeWidth={2} />
            Landmark Resmi
          </button>
          
          <button
            onClick={() => { setActiveTab('articles'); setShowForm(false) }}
            className={`flex-1 py-2 rounded-none text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${activeTab === 'articles' ? 'bg-primary-700 text-neutral-0 shadow-hard-sm' : 'text-neutral-700 hover:bg-neutral-100:bg-neutral-800'}`}
          >
            <FileText className="text-[16px]" strokeWidth={2} />
            Publikasi Kota
          </button>
        </div>

        {/* ── Conditional Forms ── */}
        {showForm && (
          <div className="bg-neutral-0 border-2 border-neutral-900 rounded-none p-5 shadow-hard-4 animate-in fade-in duration-200">
            {activeTab === 'transit' && (
              <>
                <h2 className="font-display font-bold text-base uppercase tracking-tight mb-4 text-neutral-900">Tambah Jalur Transportasi Umum Resmi</h2>
                <form onSubmit={handleTransitSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Nama Jalur / Trayek</label>
                    <input required type="text" value={routeName} onChange={e => setRouteName(e.target.value)} placeholder="Contoh: Trans Jogja Jalur 1A" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Moda Transportasi</label>
                    <select value={transportType} onChange={e => setTransportType(e.target.value as any)} className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700">
                      <option value="bus">Bus Kota / BRT</option>
                      <option value="angkot">Angkutan Kota (Angkot)</option>
                      <option value="train">Kereta LRT / Commuter</option>
                      <option value="ferry">Ferry / Kapal Penyeberangan</option>
                      <option value="other">Moda Lainnya</option>
                    </select>
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Keterangan Rute / Info Operasional</label>
                    <textarea value={routeDescription} onChange={e => setRouteDescription(e.target.value)} rows={3} placeholder="Contoh: Jalur lingkar dalam kota Yogyakarta. Beroperasi dari jam 06.00 hingga 21.00 WIB." className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Tarif Resmi flat (Rp)</label>
                    <input required type="number" value={routeFare} onChange={e => setRouteFare(e.target.value)} placeholder="Contoh: 3600" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Interval Kedatangan (Menit)</label>
                    <input required type="number" value={routeFrequency} onChange={e => setRouteFrequency(e.target.value)} placeholder="Contoh: 10" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Daftar Halte Resmi (Berurutan, pisahkan dengan koma)</label>
                    <input required type="text" value={routeStopsText} onChange={e => setRouteStopsText(e.target.value)} placeholder="Halte Bandara Adisutjipto, Halte Janti, Halte Malioboro, Halte Senopati" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  <div className="md:col-span-2 pt-3 flex justify-end gap-2 border-t border-neutral-200">
                    <button type="button" onClick={() => setShowForm(false)} className="px-4 h-[36px] border-2 border-neutral-900 bg-transparent rounded-none font-bold text-xs uppercase tracking-wider text-neutral-900 hover:bg-neutral-100">Batal</button>
                    <button disabled={transitMutation.isPending} type="submit" className="px-5 h-[36px] bg-primary-700 hover:bg-primary-600 text-neutral-0 border border-neutral-900 rounded-none font-bold text-xs uppercase tracking-wider shadow-hard-sm">
                      {transitMutation.isPending ? 'Menyimpan...' : 'Simpan Rute Resmi'}
                    </button>
                  </div>
                </form>
              </>
            )}

            {activeTab === 'landmarks' && (
              <>
                <h2 className="font-display font-bold text-base uppercase tracking-tight mb-4 text-neutral-900">Tambah Landmark Cagar Budaya / Wisata Resmi</h2>
                <form onSubmit={handleLandmarkSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Nama Landmark</label>
                    <input required type="text" value={landmarkName} onChange={e => setLandmarkName(e.target.value)} placeholder="Contoh: Tugu Pal Putih (Tugu Jogja)" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Kategori</label>
                    <select value={landmarkCategory} onChange={e => setLandmarkCategory(e.target.value as any)} className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700">
                      {Object.entries(POI_CATEGORY_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Kota</label>
                    <input required type="text" value={landmarkCity} onChange={e => setLandmarkCity(e.target.value)} placeholder="Contoh: Yogyakarta / Sleman / Bantul" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Alamat Lengkap</label>
                    <input type="text" value={landmarkAddress} onChange={e => setLandmarkAddress(e.target.value)} placeholder="Contoh: Jl. Alun-Alun Utara, Kraton, Yogyakarta" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  {/* Entrance fee ONLY for Destinasi category */}
                  {landmarkCategory === 'destination' && (
                    <div className="space-y-1 md:col-span-2 bg-primary-50 p-3 rounded-none border border-primary-700 animate-in fade-in duration-200">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-primary-700 flex items-center gap-1.5">
                        <Ticket className="text-[16px]" strokeWidth={2} />
                        Biaya Tiket Masuk / Entrance Fee Resmi (Rp)
                      </label>
                      <input
                        type="number"
                        value={landmarkFee}
                        onChange={e => setLandmarkFee(e.target.value)}
                        placeholder="Contoh: 15000 (Isi 0 jika gratis / bebas tiket)"
                        min="0"
                        className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-0 text-neutral-900 text-xs focus:border-2 focus:border-primary-700 outline-none"
                      />
                      <p className="text-[10px] text-neutral-500 mt-1">
                        Berlaku khusus untuk kategori <strong>Destinasi Wisata</strong>. Tentukan retribusi/tiket resmi Pemda per orang (dalam Rupiah).
                      </p>
                    </div>
                  )}

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Keterangan Sejarah & Deskripsi Resmi</label>
                    <textarea required value={landmarkDesc} onChange={e => setLandmarkDesc(e.target.value)} rows={3} placeholder="Contoh: Monumen bersejarah lambang persatuan kraton dengan rakyat Yogyakarta yang didirikan oleh Sri Sultan Hamengkubuwono I." className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Garis Lintang (Latitude)</label>
                    <input required type="text" value={landmarkLat} onChange={e => setLandmarkLat(e.target.value)} placeholder="-7.7829" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Garis Bujur (Longitude)</label>
                    <input required type="text" value={landmarkLng} onChange={e => setLandmarkLng(e.target.value)} placeholder="110.3671" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Cover Image URL (Opsional)</label>
                    <input type="url" value={landmarkCover} onChange={e => setLandmarkCover(e.target.value)} placeholder="https://images.unsplash.com/... atau kosongkan" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  <div className="md:col-span-2 pt-3 flex justify-end gap-2 border-t border-neutral-200">
                    <button type="button" onClick={() => setShowForm(false)} className="px-4 h-[36px] border-2 border-neutral-900 bg-transparent rounded-none font-bold text-xs uppercase tracking-wider text-neutral-900 hover:bg-neutral-100">Batal</button>
                    <button type="submit" className="px-5 h-[36px] bg-primary-700 hover:bg-primary-600 text-neutral-0 border border-neutral-900 rounded-none font-bold text-xs uppercase tracking-wider shadow-hard-sm">
                      Simpan Landmark Resmi
                    </button>
                  </div>
                </form>
              </>
            )}

            {activeTab === 'articles' && (
              <div className="text-center py-6">
                <h3 className="font-display font-bold text-base uppercase tracking-tight text-neutral-900 mb-1.5">Tulis Informasi / Panduan Resmi Kota</h3>
                <p className="text-xs text-neutral-600 mb-4 max-w-sm mx-auto">Sampaikan sejarah, potensi daerah, atau perubahan operasional sarana pariwisata langsung ke feed artikel komunitas.</p>
                <Link
                  to="/write-article"
                  state={{ returnTo: '/dashboard-lg' }}
                  className="inline-flex items-center gap-1.5 px-5 h-[40px] bg-primary-700 hover:bg-primary-600 text-neutral-0 font-bold rounded-none border border-neutral-900 text-xs uppercase tracking-wider shadow-hard-sm transition-all"
                >
                  <FileEdit className="text-[16px]" strokeWidth={2} />
                  Mulai Menulis Artikel Resmi
                </Link>
              </div>
            )}
          </div>
        )}

        {/* ── Conditional Data List ── */}
        <div className="bg-neutral-0 border-2 border-neutral-900 rounded-none p-5 shadow-hard-4">
          {activeTab === 'transit' && (
            <>
              <h2 className="font-display font-bold text-lg uppercase tracking-tight mb-4 text-neutral-900">Jalur Transportasi Umum Terdaftar</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {routesLoading ? (
                  <div className="col-span-full py-8 text-center text-neutral-500 text-xs">Memuat data...</div>
                ) : !routes || routes.length === 0 ? (
                  <div className="col-span-full py-12 text-center text-neutral-500 text-xs bg-neutral-50 rounded-none border border-neutral-200 border-dashed">
                    Belum ada jalur transportasi resmi yang terdaftar.
                  </div>
                ) : (
                  routes.map((route: any) => (
                    <div key={route.id} className="bg-neutral-0 rounded-none border border-neutral-200 hover:border-neutral-900 p-4 shadow-xs hover:shadow-hard-sm relative">
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2">
                          <Bus size={18} strokeWidth={2} className="text-primary-700" />
                          <h3 className="font-bold text-xs text-neutral-900">{route.route_name}</h3>
                        </div>
                        <span className="px-2 py-0.5 bg-primary-50 text-primary-700 text-[9px] font-bold uppercase rounded-none border border-primary-700 tracking-wider shadow-hard-sm">
                          {route.transport_type}
                        </span>
                      </div>
                      
                      <p className="text-xs text-neutral-600 mb-3 leading-relaxed">{route.description || 'Tidak ada deskripsi.'}</p>
                      
                      <div className="bg-neutral-50 p-2.5 rounded-none border border-neutral-200 space-y-1">
                        <p className="text-[10px] text-neutral-900 leading-snug">
                          <strong>Pemberhentian Resmi:</strong> {route.stops.map((s: any) => s.name).join(' → ') || 'Belum diisi'}
                        </p>
                        <div className="flex justify-between text-[9px] text-neutral-500 pt-1 border-t border-neutral-200">
                          <span>Tarif Resmi: <strong>Rp {route.fare_from?.toLocaleString('id-ID') || '3.600'}</strong></span>
                          <span>Interval: <strong>Tiap {route.frequency_minutes || 10} mnt</strong></span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {activeTab === 'landmarks' && (
            <>
              <h2 className="font-display font-bold text-lg uppercase tracking-tight mb-4 text-neutral-900">Daftar Landmark Resmi Terdaftar</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(() => {
                  const saved = localStorage.getItem('kotau_custom_pois')
                  const customPois = saved ? JSON.parse(saved) : []
                  const officialPois = customPois.filter((p: any) => p.is_official)
                  
                  if (officialPois.length === 0) {
                    return (
                      <div className="col-span-full py-12 text-center text-neutral-500 text-xs bg-neutral-50 rounded-none border border-neutral-200 border-dashed">
                        Belum ada landmark resmi yang didaftarkan.
                      </div>
                    )
                  }

                  return officialPois.map((poi: any) => (
                    <div key={poi.id} className="bg-neutral-0 rounded-none border border-neutral-200 hover:border-neutral-900 overflow-hidden shadow-xs hover:shadow-hard-sm flex flex-col">
                      <div className="h-28 bg-neutral-100 relative border-b border-neutral-200">
                        {poi.cover_image_url ? (
                          <img src={poi.cover_image_url} alt={poi.name} referrerPolicy="no-referrer" className="w-full h-full object-cover rounded-none" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Image className="text-3xl text-neutral-400" strokeWidth={2} />
                          </div>
                        )}
                        <span className="absolute top-2 left-2 px-2 py-0.5 bg-neutral-0 border border-neutral-900 text-neutral-900 text-[9px] font-bold uppercase rounded-none shadow-hard-sm flex items-center gap-0.5">
                          <CheckCircle className="text-[12px] text-primary-700" strokeWidth={2} />
                          Resmi
                        </span>
                      </div>
                      <div className="p-3 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-bold text-xs text-neutral-900 line-clamp-1">{poi.name}</h3>
                          <p className="text-xs text-neutral-600 mt-1 line-clamp-2">{poi.description || 'Tidak ada deskripsi.'}</p>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-neutral-500 mt-3">
                          <MapPin className="text-[12px]" strokeWidth={2} />
                          {(() => {
                            const pt = parsePostGISPoint(poi.location)
                            return <span>{pt.lat.toFixed(4)}, {pt.lng.toFixed(4)}</span>
                          })()}
                        </div>
                      </div>
                    </div>
                  ))
                })()}
              </div>
            </>
          )}

          {activeTab === 'articles' && (
            <>
              <h2 className="font-display font-bold text-lg uppercase tracking-tight mb-4 text-neutral-900">Publikasi Artikel Resmi Saya</h2>
              <div className="grid grid-cols-1 gap-3">
                {articlesLoading ? (
                  <div className="py-8 text-center text-neutral-500 text-xs">Memuat artikel...</div>
                ) : lgArticles.length === 0 ? (
                  <div className="py-12 text-center text-neutral-500 text-xs bg-neutral-50 rounded-none border border-neutral-200 border-dashed">
                    Belum ada artikel resmi yang Anda publikasikan.
                  </div>
                ) : (
                  lgArticles.map((art: any) => (
                    <div key={art.id} className="bg-neutral-0 rounded-none border border-neutral-200 hover:border-neutral-900 p-4 shadow-xs hover:shadow-hard-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <h3 className="font-bold text-xs text-neutral-900 uppercase tracking-wide">{art.title}</h3>
                        <p className="text-xs text-neutral-600 mt-1 line-clamp-1">{art.excerpt || 'Tidak ada deskripsi.'}</p>
                        <p className="text-[10px] text-neutral-500 mt-1.5">Dibuat pada: {new Date(art.published_at).toLocaleDateString('id-ID')}</p>
                      </div>
                      <Link to={`/articles`} className="px-4 h-[36px] border-2 border-neutral-900 rounded-none text-xs font-bold uppercase tracking-wider text-neutral-900 hover:bg-neutral-100 flex items-center justify-center">
                        Lihat Feed
                      </Link>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  )
}
