import { useState } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchListings, createListing, fetchTransportRoutes, createTransportRoute } from '@/lib/api/listings'
import { addCustomPOI } from '@/lib/api/poi'
import type { CreateListingPayload, ListingType } from '@/types/listing'
import { LISTING_TYPE_LABELS } from '@/types/listing'
import { POI_CATEGORY_LABELS } from '@/types/poi'
import { parsePostGISPoint } from '@/types/geo'

type DashboardTab = 'listings' | 'transit' | 'landmarks'

export function DashboardLC() {
  const { isAuthenticated, profile } = useAuth()
  const queryClient = useQueryClient()
  
  const [activeTab, setActiveTab] = useState<DashboardTab>('listings')
  const [showForm, setShowForm] = useState(false)
  
  // ── Form States ──
  // Listing Form
  const [name, setName] = useState('')
  const [type, setType] = useState<ListingType>('accommodation')
  const [address, setAddress] = useState('')
  const [priceFrom, setPriceFrom] = useState('')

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
  const [landmarkLat, setLandmarkLat] = useState('-7.7956')
  const [landmarkLng, setLandmarkLng] = useState('110.3695')
  const [landmarkCover, setLandmarkCover] = useState('')

  // ── Queries ──
  const { data: listings, isLoading: listingsLoading } = useQuery({
    queryKey: ['listings'],
    queryFn: fetchListings,
    enabled: isAuthenticated && profile?.category === 'lc'
  })

  const { data: routes, isLoading: routesLoading } = useQuery({
    queryKey: ['transport-routes'],
    queryFn: fetchTransportRoutes,
    enabled: isAuthenticated && profile?.category === 'lc'
  })

  // ── Mutations ──
  const listingMutation = useMutation({
    mutationFn: (payload: CreateListingPayload) => createListing(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listings'] })
      setShowForm(false)
      setName('')
      setAddress('')
      setPriceFrom('')
      alert('Layanan berhasil didaftarkan!')
    }
  })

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
      alert('Rute transportasi berhasil ditambahkan!')
    }
  })

  const landmarkMutation = useMutation({
    mutationFn: async (payload: any) => {
      try {
        await addCustomPOI(payload)
      } catch (err) {
        console.warn('Supabase POI insert failed, saving to local storage fallback:', err)
      }
      const saved = localStorage.getItem('kotau_custom_pois')
      const customPois = saved ? JSON.parse(saved) : []
      customPois.unshift(payload)
      localStorage.setItem('kotau_custom_pois', JSON.stringify(customPois))
      return payload
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pois'] })
      setShowForm(false)
      setLandmarkName('')
      setLandmarkCity('Yogyakarta')
      setLandmarkAddress('')
      setLandmarkFee('')
      setLandmarkDesc('')
      setLandmarkCover('')
      alert('Landmark / POI baru berhasil didaftarkan!')
    }
  })

  // Access Protection
  if (!isAuthenticated || profile?.category !== 'lc') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[100dvh] text-center px-4 pt-24 pb-8 bg-surface">
        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
          <span className="material-symbols-outlined text-red-500 text-3xl">lock</span>
        </div>
        <h2 className="font-display text-3xl font-black text-text-primary mb-2">Akses Terbatas</h2>
        <p className="text-text-secondary max-w-sm">Halaman ini khusus untuk mitra Local Community (LC) terdaftar.</p>
      </div>
    )
  }

  // ── Submit Handlers ──
  const handleListingSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const payload: CreateListingPayload = {
      owner_id: profile.id,
      name,
      type,
      description: `Layanan mitra lokal berkualitas tinggi di Yogyakarta.`,
      address,
      city: 'Yogyakarta',
      location: { type: 'Point', coordinates: [110.365839, -7.792784] },
      cover_image_url: null,
      images: [],
      price_range: 'budget',
      price_from: parseInt(priceFrom) || 0,
      price_unit: 'hari',
      contact_phone: null,
      contact_whatsapp: null,
      contact_email: null,
      contact_instagram: null,
      operating_hours: null,
      amenities: ['Layanan Ramah', 'Terverifikasi'],
      is_active: true,
      metadata: {},
    }
    listingMutation.mutate(payload)
  }

  const handleTransitSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Parse stops
    const stops = routeStopsText.split(',').map((stopName, idx) => ({
      name: stopName.trim(),
      location: { type: 'Point' as const, coordinates: [110.365839 + idx * 0.005, -7.792784] },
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
      fare_to: (parseInt(routeFare) ? parseInt(routeFare) + 5000 : null),
      frequency_minutes: parseInt(routeFrequency) || null,
      is_active: true,
      is_verified: false,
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
      location: { type: 'Point' as const, coordinates: [parseFloat(landmarkLng) || 110.365839, parseFloat(landmarkLat) || -7.792784] },
      rating: 5.0,
      cover_image_url: landmarkCover || null,
      description: landmarkDesc,
    }
    landmarkMutation.mutate(payload)
  }

  return (
    <div className="w-full min-h-[100dvh] bg-surface pb-24 pt-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto flex flex-col gap-6 animate-fade-in">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 bg-surface-card border border-border rounded-2xl shadow-sm">
          <div>
            <h1 className="font-display font-black text-2xl sm:text-3xl text-text-primary leading-tight flex items-center gap-2">
              <span className="material-symbols-outlined text-brand-blue text-[32px]">storefront</span>
              Dashboard Mitra Lokal
            </h1>
            <p className="text-text-secondary text-sm mt-1">Kelola usaha, transportasi, dan landmark di kota Anda.</p>
          </div>
          
          <button 
            onClick={() => setShowForm(!showForm)}
            className="px-5 py-2.5 bg-brand-blue text-white rounded-full font-bold text-xs hover:bg-brand-blue/90 transition-transform flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">{showForm ? 'close' : 'add'}</span>
            {showForm ? 'Batal' : activeTab === 'listings' ? 'Tambah Usaha' : activeTab === 'transit' ? 'Tambah Rute' : 'Tambah Landmark'}
          </button>
        </div>

        {/* Tab System */}
        <div className="flex border border-border bg-surface-card rounded-xl p-1.5 shadow-sm">
          <button
            onClick={() => { setActiveTab('listings'); setShowForm(false) }}
            className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${activeTab === 'listings' ? 'bg-text-primary text-white' : 'text-text-secondary hover:text-text-primary'}`}
          >
            <span className="material-symbols-outlined text-[18px]">storefront</span>
            Usaha Saya (Listings)
          </button>
          
          <button
            onClick={() => { setActiveTab('transit'); setShowForm(false) }}
            className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${activeTab === 'transit' ? 'bg-text-primary text-white' : 'text-text-secondary hover:text-text-primary'}`}
          >
            <span className="material-symbols-outlined text-[18px]">route</span>
            Rute Transportasi
          </button>
          
          <button
            onClick={() => { setActiveTab('landmarks'); setShowForm(false) }}
            className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${activeTab === 'landmarks' ? 'bg-text-primary text-white' : 'text-text-secondary hover:text-text-primary'}`}
          >
            <span className="material-symbols-outlined text-[18px]">location_on</span>
            Landmark / POI
          </button>
        </div>

        {/* ── Conditional Forms ── */}
        {showForm && (
          <div className="bg-surface-card border border-border rounded-2xl p-6 shadow-md animate-in fade-in duration-300">
            {activeTab === 'listings' && (
              <>
                <h2 className="font-display font-black text-lg mb-4 text-text-primary">Daftarkan Usaha Baru</h2>
                <form onSubmit={handleListingSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-text-primary">Nama Usaha</label>
                    <input required type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Contoh: Jogja Car Rental" className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue" />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-text-primary">Kategori</label>
                    <select value={type} onChange={e => setType(e.target.value as ListingType)} className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue">
                      {Object.entries(LISTING_TYPE_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-xs font-bold text-text-primary">Alamat Lengkap</label>
                    <input required type="text" value={address} onChange={e => setAddress(e.target.value)} placeholder="Contoh: Jl. Diponegoro No. 10, Yogyakarta" className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-text-primary">Harga Mulai Dari (Rp)</label>
                    <input required type="number" value={priceFrom} onChange={e => setPriceFrom(e.target.value)} placeholder="Contoh: 150000" className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue" />
                  </div>

                  <div className="md:col-span-2 pt-4 flex justify-end gap-2 border-t border-border/50">
                    <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 border border-border rounded-full font-bold text-xs text-text-secondary hover:bg-surface-secondary">Batal</button>
                    <button disabled={listingMutation.isPending} type="submit" className="px-6 py-2.5 bg-brand-blue text-white rounded-full font-bold text-xs hover:bg-brand-blue/90">
                      {listingMutation.isPending ? 'Menyimpan...' : 'Simpan Usaha'}
                    </button>
                  </div>
                </form>
              </>
            )}

            {activeTab === 'transit' && (
              <>
                <h2 className="font-display font-black text-lg mb-4 text-text-primary">Tambah Rute Transportasi Lokal</h2>
                <form onSubmit={handleTransitSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-text-primary">Nama Rute</label>
                    <input required type="text" value={routeName} onChange={e => setRouteName(e.target.value)} placeholder="Contoh: Shuttle Trans-Malioboro" className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue" />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-text-primary">Moda Transportasi</label>
                    <select value={transportType} onChange={e => setTransportType(e.target.value as any)} className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue">
                      <option value="bus">Bus / Shuttle</option>
                      <option value="angkot">Angkot / Elf</option>
                      <option value="train">Kereta Api</option>
                      <option value="other">Lainnya (Ojek/Sewa)</option>
                    </select>
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-xs font-bold text-text-primary">Deskripsi Rute / Jadwal</label>
                    <textarea value={routeDescription} onChange={e => setRouteDescription(e.target.value)} rows={3} placeholder="Contoh: Beroperasi tiap 15 menit dari halte stasiun utama ke Malioboro." className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-text-primary">Tarif Rata-rata (Rp)</label>
                    <input required type="number" value={routeFare} onChange={e => setRouteFare(e.target.value)} placeholder="Contoh: 5000" className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-text-primary">Frekuensi Kedatangan (Menit)</label>
                    <input required type="number" value={routeFrequency} onChange={e => setRouteFrequency(e.target.value)} placeholder="Contoh: 15" className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue" />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-xs font-bold text-text-primary">Daftar Pemberhentian / Halte (Pisahkan dengan koma)</label>
                    <input required type="text" value={routeStopsText} onChange={e => setRouteStopsText(e.target.value)} placeholder="Halte Stasiun Tugu, Halte Malioboro 1, Halte Beringharjo, Alun-Alun" className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue" />
                  </div>

                  <div className="md:col-span-2 pt-4 flex justify-end gap-2 border-t border-border/50">
                    <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 border border-border rounded-full font-bold text-xs text-text-secondary hover:bg-surface-secondary">Batal</button>
                    <button disabled={transitMutation.isPending} type="submit" className="px-6 py-2.5 bg-brand-blue text-white rounded-full font-bold text-xs hover:bg-brand-blue/90">
                      {transitMutation.isPending ? 'Menyimpan...' : 'Simpan Rute'}
                    </button>
                  </div>
                </form>
              </>
            )}

            {activeTab === 'landmarks' && (
              <>
                <h2 className="font-display font-black text-lg mb-4 text-text-primary">Tambah Landmark / POI Baru</h2>
                <form onSubmit={handleLandmarkSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-text-primary">Nama Landmark / POI</label>
                    <input required type="text" value={landmarkName} onChange={e => setLandmarkName(e.target.value)} placeholder="Contoh: Museum Kereta Keraton" className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue" />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-text-primary">Kategori Landmark</label>
                    <select value={landmarkCategory} onChange={e => setLandmarkCategory(e.target.value as any)} className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue">
                      {Object.entries(POI_CATEGORY_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-text-primary">Kota</label>
                    <input required type="text" value={landmarkCity} onChange={e => setLandmarkCity(e.target.value)} placeholder="Contoh: Yogyakarta / Sleman / Bantul" className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-text-primary">Alamat Lengkap</label>
                    <input type="text" value={landmarkAddress} onChange={e => setLandmarkAddress(e.target.value)} placeholder="Contoh: Jl. Rotowijan No.1, Panembahan, Kraton" className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue" />
                  </div>

                  {/* Entrance fee ONLY for Destinasi category */}
                  {landmarkCategory === 'destination' && (
                    <div className="space-y-1 md:col-span-2 bg-brand-blue/5 p-4 rounded-xl border border-brand-blue/20 animate-in fade-in duration-200">
                      <label className="text-xs font-bold text-brand-blue flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px]">confirmation_number</span>
                        Biaya Tiket Masuk / Entrance Fee (Rp)
                      </label>
                      <input
                        type="number"
                        value={landmarkFee}
                        onChange={e => setLandmarkFee(e.target.value)}
                        placeholder="Contoh: 15000 (Isi 0 jika gratis / bebas tiket)"
                        min="0"
                        className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue outline-none"
                      />
                      <p className="text-[11px] text-text-muted mt-1">
                        Berlaku khusus untuk kategori <strong>Destinasi Wisata</strong>. Tentukan nominal tiket per orang (dalam Rupiah).
                      </p>
                    </div>
                  )}

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-xs font-bold text-text-primary">Deskripsi Singkat</label>
                    <textarea required value={landmarkDesc} onChange={e => setLandmarkDesc(e.target.value)} rows={3} placeholder="Contoh: Menyimpan berbagai koleksi kereta kencana bersejarah milik keraton Kasultanan Yogyakarta." className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-text-primary">Garis Lintang (Latitude)</label>
                    <input required type="text" value={landmarkLat} onChange={e => setLandmarkLat(e.target.value)} placeholder="-7.8052" className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-text-primary">Garis Bujur (Longitude)</label>
                    <input required type="text" value={landmarkLng} onChange={e => setLandmarkLng(e.target.value)} placeholder="110.3647" className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue" />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-xs font-bold text-text-primary">Cover Image URL (Opsional)</label>
                    <input type="url" value={landmarkCover} onChange={e => setLandmarkCover(e.target.value)} placeholder="Contoh: https://images.unsplash.com/... atau kosongkan" className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary text-sm focus:border-brand-blue" />
                  </div>

                  <div className="md:col-span-2 pt-4 flex justify-end gap-2 border-t border-border/50">
                    <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 border border-border rounded-full font-bold text-xs text-text-secondary hover:bg-surface-secondary">Batal</button>
                    <button type="submit" className="px-6 py-2.5 bg-brand-blue text-white rounded-full font-bold text-xs hover:bg-brand-blue/90">
                      Simpan Landmark
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        )}

        {/* ── Conditional Data List ── */}
        <div className="bg-surface-card border border-border rounded-2xl p-6 shadow-sm">
          {activeTab === 'listings' && (
            <>
              <h2 className="font-display font-black text-xl mb-4 text-text-primary">Daftar Usaha Terdaftar</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {listingsLoading ? (
                  <div className="col-span-full py-8 text-center text-text-secondary">Memuat data...</div>
                ) : listings?.length === 0 ? (
                  <div className="col-span-full py-12 text-center text-text-secondary bg-surface rounded-2xl border border-border border-dashed">
                    Belum ada usaha yang didaftarkan.
                  </div>
                ) : (
                  listings?.map(listing => (
                    <div key={listing.id} className="bg-surface rounded-xl border border-border p-4 shadow-sm hover:border-brand-blue/30 transition-all flex flex-col justify-between">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded bg-brand-blue/10 text-brand-blue flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined">storefront</span>
                        </div>
                        <div>
                          <h3 className="font-bold text-sm text-text-primary line-clamp-1">{listing.name}</h3>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-text-secondary mt-0.5">{LISTING_TYPE_LABELS[listing.type]}</p>
                        </div>
                      </div>
                      <p className="text-xs text-text-secondary line-clamp-1 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">location_on</span>
                        {listing.address}
                      </p>
                      <div className="mt-4 pt-3 border-t border-border/50 flex justify-between items-center text-[10px]">
                        <span className={`font-bold ${listing.is_active ? 'text-accent-green' : 'text-text-muted'}`}>
                          {listing.is_active ? 'Aktif' : 'Non-aktif'}
                        </span>
                        <span className="text-text-muted font-bold">{listing.price_from ? `Rp ${listing.price_from.toLocaleString('id-ID')}` : 'Gratis'}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {activeTab === 'transit' && (
            <>
              <h2 className="font-display font-black text-xl mb-4 text-text-primary">Daftar Rute Transportasi</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {routesLoading ? (
                  <div className="col-span-full py-8 text-center text-text-secondary">Memuat data...</div>
                ) : !routes || routes.length === 0 ? (
                  <div className="col-span-full py-12 text-center text-text-secondary bg-surface rounded-2xl border border-border border-dashed">
                    Belum ada rute transportasi lokal terdaftar.
                  </div>
                ) : (
                  routes.map((route: any) => (
                    <div key={route.id} className="bg-surface rounded-xl border border-border p-4 shadow-sm animate-in fade-in">
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-brand-blue">
                            {route.transport_type === 'bus' ? 'directions_bus' : route.transport_type === 'angkot' ? 'directions_transit' : 'route'}
                          </span>
                          <h3 className="font-bold text-sm text-text-primary">{route.route_name}</h3>
                        </div>
                        <span className="px-2 py-0.5 bg-brand-blue/10 text-brand-blue text-[9px] font-bold uppercase rounded-full tracking-wider">
                          {route.transport_type}
                        </span>
                      </div>
                      
                      <p className="text-xs text-text-secondary mb-3 leading-relaxed">{route.description || 'Tidak ada deskripsi.'}</p>
                      
                      <div className="bg-surface-secondary/50 p-2.5 rounded-lg space-y-1.5">
                        <p className="text-[10px] text-text-primary leading-snug">
                          <strong>Halte:</strong> {route.stops.map((s: any) => s.name).join(' → ') || 'Belum diisi'}
                        </p>
                        <div className="flex justify-between text-[9px] text-text-secondary pt-1 border-t border-border/30">
                          <span>Tarif: <strong>Rp {route.fare_from?.toLocaleString('id-ID') || '5.000'}</strong></span>
                          <span>Frekuensi: <strong>Tiap {route.frequency_minutes || 15} mnt</strong></span>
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
              <h2 className="font-display font-black text-xl mb-4 text-text-primary">Daftar Landmark / POI Saya</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(() => {
                  const saved = localStorage.getItem('kotau_custom_pois')
                  const customPois = saved ? JSON.parse(saved) : []
                  
                  if (customPois.length === 0) {
                    return (
                      <div className="col-span-full py-12 text-center text-text-secondary bg-surface rounded-2xl border border-border border-dashed">
                        Belum ada landmark yang didaftarkan.
                      </div>
                    )
                  }

                  return customPois.map((poi: any) => (
                    <div key={poi.id} className="bg-surface rounded-xl border border-border overflow-hidden shadow-sm flex flex-col animate-in fade-in">
                      <div className="h-28 bg-surface-secondary relative">
                        {poi.cover_image_url ? (
                          <img src={poi.cover_image_url} alt={poi.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="material-symbols-outlined text-3xl text-text-muted">landscape</span>
                          </div>
                        )}
                        <span className="absolute top-2 left-2 px-2 py-0.5 bg-black/50 backdrop-blur text-white text-[9px] font-bold uppercase rounded">
                          {POI_CATEGORY_LABELS[poi.category as keyof typeof POI_CATEGORY_LABELS] || poi.category}
                        </span>
                      </div>
                      <div className="p-3 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-bold text-sm text-text-primary line-clamp-1">{poi.name}</h3>
                          <p className="text-xs text-text-secondary mt-1 line-clamp-2">{poi.description || 'Tidak ada deskripsi.'}</p>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-text-muted mt-3">
                          <span className="material-symbols-outlined text-[12px]">location_on</span>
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
        </div>

      </div>
    </div>
  )
}
