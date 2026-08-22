import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/features/auth/useAuth'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchListings, createListing, fetchTransportRoutes, createTransportRoute } from '@/lib/api/listings'
import { addCustomPOI } from '@/lib/api/poi'
import type { CreateListingPayload, ListingType } from '@/types/listing'
import { LISTING_TYPE_LABELS } from '@/types/listing'
import { POI_CATEGORY_LABELS } from '@/types/poi'
import { parsePostGISPoint } from '@/types/geo'
import { Box, Bus, Image, Lock, MapPin, Route, Store, Ticket } from 'lucide-react'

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
      <div className="flex flex-col items-center justify-center min-h-[100dvh] text-center px-4 pt-24 pb-8 bg-neutral-50">
        <div className="w-14 h-14 rounded-none bg-error-bg border-2 border-neutral-900 flex items-center justify-center mb-4 shadow-hard-sm">
          <Lock className="text-error text-3xl" strokeWidth={2} />
        </div>
        <h2 className="font-display text-2xl font-bold text-neutral-900 mb-2 uppercase tracking-tight">Akses Terbatas</h2>
        <p className="text-neutral-600 text-xs max-w-sm">Halaman ini khusus untuk mitra Local Community (LC) terdaftar.</p>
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
              <Store className="text-primary-700 text-[28px]" strokeWidth={2} />
              Dashboard Mitra Lokal
            </h1>
            <p className="text-neutral-600 text-xs mt-0.5">Kelola usaha, transportasi, dan landmark di kota Anda.</p>
          </div>
          
          <button 
            onClick={() => setShowForm(!showForm)}
            className="h-[36px] px-4 bg-bauhaus-yellow hover:bg-bauhaus-yellow/90 text-neutral-900 border-2 border-neutral-900 rounded-none font-bold text-xs uppercase tracking-wider shadow-hard active:translate-x-[2px] active:translate-y-[2px] active:shadow-none flex items-center gap-1.5 cursor-pointer"
          >
            <Box className="text-[16px]" strokeWidth={2} />
            {showForm ? 'Batal' : activeTab === 'listings' ? 'Tambah Usaha' : activeTab === 'transit' ? 'Tambah Rute' : 'Tambah Landmark'}
          </button>
        </div>

        {/* Tab System */}
        <div className="flex border-2 border-neutral-900 bg-neutral-0 rounded-none p-1 shadow-hard-sm gap-1">
          <button
            onClick={() => { setActiveTab('listings'); setShowForm(false) }}
            className={`flex-1 py-2 rounded-none text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${activeTab === 'listings' ? 'bg-primary-700 text-neutral-0 shadow-hard-sm' : 'text-neutral-700 hover:bg-neutral-100:bg-neutral-800'}`}
          >
            <Store className="text-[16px]" strokeWidth={2} />
            Usaha (Listings)
          </button>
          
          <button
            onClick={() => { setActiveTab('transit'); setShowForm(false) }}
            className={`flex-1 py-2 rounded-none text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${activeTab === 'transit' ? 'bg-primary-700 text-neutral-0 shadow-hard-sm' : 'text-neutral-700 hover:bg-neutral-100:bg-neutral-800'}`}
          >
            <Route className="text-[16px]" strokeWidth={2} />
            Rute Transportasi
          </button>
          
          <button
            onClick={() => { setActiveTab('landmarks'); setShowForm(false) }}
            className={`flex-1 py-2 rounded-none text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${activeTab === 'landmarks' ? 'bg-primary-700 text-neutral-0 shadow-hard-sm' : 'text-neutral-700 hover:bg-neutral-100:bg-neutral-800'}`}
          >
            <MapPin className="text-[16px]" strokeWidth={2} />
            Landmark / POI
          </button>
        </div>

        {/* ── Conditional Forms ── */}
        {showForm && (
          <div className="bg-neutral-0 border-2 border-neutral-900 rounded-none p-5 shadow-hard-4 animate-in fade-in duration-200">
            {activeTab === 'listings' && (
              <>
                <h2 className="font-display font-bold text-base uppercase tracking-tight mb-4 text-neutral-900">Daftarkan Usaha Baru</h2>
                <form onSubmit={handleListingSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Nama Usaha</label>
                    <input required type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Contoh: Jogja Car Rental" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Kategori</label>
                    <select value={type} onChange={e => setType(e.target.value as ListingType)} className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700">
                      {Object.entries(LISTING_TYPE_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Alamat Lengkap</label>
                    <input required type="text" value={address} onChange={e => setAddress(e.target.value)} placeholder="Contoh: Jl. Diponegoro No. 10, Yogyakarta" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Harga Mulai Dari (Rp)</label>
                    <input required type="number" value={priceFrom} onChange={e => setPriceFrom(e.target.value)} placeholder="Contoh: 150000" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  <div className="md:col-span-2 pt-3 flex justify-end gap-2 border-t border-neutral-200">
                    <button type="button" onClick={() => setShowForm(false)} className="px-4 h-[36px] border-2 border-neutral-900 bg-transparent rounded-none font-bold text-xs uppercase tracking-wider text-neutral-900 hover:bg-neutral-100">Batal</button>
                    <button disabled={listingMutation.isPending} type="submit" className="px-5 h-[36px] bg-primary-700 hover:bg-primary-600 text-neutral-0 border border-neutral-900 rounded-none font-bold text-xs uppercase tracking-wider shadow-hard-sm">
                      {listingMutation.isPending ? 'Menyimpan...' : 'Simpan Usaha'}
                    </button>
                  </div>
                </form>
              </>
            )}

            {activeTab === 'transit' && (
              <>
                <h2 className="font-display font-bold text-base uppercase tracking-tight mb-4 text-neutral-900">Tambah Rute Transportasi Lokal</h2>
                <form onSubmit={handleTransitSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Nama Rute</label>
                    <input required type="text" value={routeName} onChange={e => setRouteName(e.target.value)} placeholder="Contoh: Shuttle Trans-Malioboro" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Moda Transportasi</label>
                    <select value={transportType} onChange={e => setTransportType(e.target.value as any)} className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700">
                      <option value="bus">Bus / Shuttle</option>
                      <option value="angkot">Angkot / Elf</option>
                      <option value="train">Kereta Api</option>
                      <option value="other">Lainnya (Ojek/Sewa)</option>
                    </select>
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Deskripsi Rute / Jadwal</label>
                    <textarea value={routeDescription} onChange={e => setRouteDescription(e.target.value)} rows={3} placeholder="Contoh: Beroperasi tiap 15 menit dari halte stasiun utama ke Malioboro." className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Tarif Rata-rata (Rp)</label>
                    <input required type="number" value={routeFare} onChange={e => setRouteFare(e.target.value)} placeholder="Contoh: 5000" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Frekuensi Kedatangan (Menit)</label>
                    <input required type="number" value={routeFrequency} onChange={e => setRouteFrequency(e.target.value)} placeholder="Contoh: 15" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Daftar Pemberhentian / Halte (Pisahkan dengan koma)</label>
                    <input required type="text" value={routeStopsText} onChange={e => setRouteStopsText(e.target.value)} placeholder="Halte Stasiun Tugu, Halte Malioboro 1, Halte Beringharjo, Alun-Alun" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  <div className="md:col-span-2 pt-3 flex justify-end gap-2 border-t border-neutral-200">
                    <button type="button" onClick={() => setShowForm(false)} className="px-4 h-[36px] border-2 border-neutral-900 bg-transparent rounded-none font-bold text-xs uppercase tracking-wider text-neutral-900 hover:bg-neutral-100">Batal</button>
                    <button disabled={transitMutation.isPending} type="submit" className="px-5 h-[36px] bg-primary-700 hover:bg-primary-600 text-neutral-0 border border-neutral-900 rounded-none font-bold text-xs uppercase tracking-wider shadow-hard-sm">
                      {transitMutation.isPending ? 'Menyimpan...' : 'Simpan Rute'}
                    </button>
                  </div>
                </form>
              </>
            )}

            {activeTab === 'landmarks' && (
              <>
                <h2 className="font-display font-bold text-base uppercase tracking-tight mb-4 text-neutral-900">Tambah Landmark / POI Baru</h2>
                <form onSubmit={handleLandmarkSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Nama Landmark / POI</label>
                    <input required type="text" value={landmarkName} onChange={e => setLandmarkName(e.target.value)} placeholder="Contoh: Museum Kereta Keraton" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Kategori Landmark</label>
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
                    <input type="text" value={landmarkAddress} onChange={e => setLandmarkAddress(e.target.value)} placeholder="Contoh: Jl. Rotowijan No.1, Panembahan, Kraton" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  {/* Entrance fee ONLY for Destinasi category */}
                  {landmarkCategory === 'destination' && (
                    <div className="space-y-1 md:col-span-2 bg-primary-50 p-3 rounded-none border border-primary-700 animate-in fade-in duration-200">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-primary-700 flex items-center gap-1.5">
                        <Ticket className="text-[16px]" strokeWidth={2} />
                        Biaya Tiket Masuk / Entrance Fee (Rp)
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
                        Berlaku khusus untuk kategori <strong>Destinasi Wisata</strong>. Tentukan nominal tiket per orang (dalam Rupiah).
                      </p>
                    </div>
                  )}

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Deskripsi Singkat</label>
                    <textarea required value={landmarkDesc} onChange={e => setLandmarkDesc(e.target.value)} rows={3} placeholder="Contoh: Menyimpan berbagai koleksi kereta kencana bersejarah milik keraton Kasultanan Yogyakarta." className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Garis Lintang (Latitude)</label>
                    <input required type="text" value={landmarkLat} onChange={e => setLandmarkLat(e.target.value)} placeholder="-7.8052" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Garis Bujur (Longitude)</label>
                    <input required type="text" value={landmarkLng} onChange={e => setLandmarkLng(e.target.value)} placeholder="110.3647" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Cover Image URL (Opsional)</label>
                    <input type="url" value={landmarkCover} onChange={e => setLandmarkCover(e.target.value)} placeholder="Contoh: https://images.unsplash.com/... atau kosongkan" className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:border-2 focus:border-primary-700" />
                  </div>

                  <div className="md:col-span-2 pt-3 flex justify-end gap-2 border-t border-neutral-200">
                    <button type="button" onClick={() => setShowForm(false)} className="px-4 h-[36px] border-2 border-neutral-900 bg-transparent rounded-none font-bold text-xs uppercase tracking-wider text-neutral-900 hover:bg-neutral-100">Batal</button>
                    <button type="submit" className="px-5 h-[36px] bg-primary-700 hover:bg-primary-600 text-neutral-0 border border-neutral-900 rounded-none font-bold text-xs uppercase tracking-wider shadow-hard-sm">
                      Simpan Landmark
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        )}

        {/* ── Conditional Data List ── */}
        <div className="bg-neutral-0 border-2 border-neutral-900 rounded-none p-5 shadow-hard-4">
          {activeTab === 'listings' && (
            <>
              <h2 className="font-display font-bold text-lg uppercase tracking-tight mb-4 text-neutral-900">Daftar Usaha Terdaftar</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {listingsLoading ? (
                  <div className="col-span-full py-8 text-center text-neutral-500 text-xs">Memuat data...</div>
                ) : listings?.length === 0 ? (
                  <div className="col-span-full py-12 text-center text-neutral-500 text-xs bg-neutral-50 rounded-none border border-neutral-200 border-dashed">
                    Belum ada usaha yang didaftarkan.
                  </div>
                ) : (
                  listings?.map(listing => (
                    <div key={listing.id} className="bg-neutral-0 rounded-none border border-neutral-200 hover:border-neutral-900 p-4 shadow-xs hover:shadow-hard-sm transition-all flex flex-col justify-between">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 rounded-none border border-neutral-900 bg-primary-50 text-primary-700 flex items-center justify-center shrink-0 shadow-hard-sm">
                          <Store className="text-[20px]" strokeWidth={2} />
                        </div>
                        <div>
                          <h3 className="font-bold text-xs text-neutral-900 line-clamp-1">{listing.name}</h3>
                          <p className="text-[9px] font-bold uppercase tracking-wider text-neutral-500 mt-0.5">{LISTING_TYPE_LABELS[listing.type]}</p>
                        </div>
                      </div>
                      <p className="text-xs text-neutral-600 line-clamp-1 flex items-center gap-1">
                        <MapPin className="text-[14px]" strokeWidth={2} />
                        {listing.address}
                      </p>
                      <div className="mt-3 pt-2 border-t border-neutral-200 flex justify-between items-center text-[10px]">
                        <span className={`font-bold uppercase tracking-wider ${listing.is_active ? 'text-success' : 'text-neutral-400'}`}>
                          {listing.is_active ? 'Aktif' : 'Non-aktif'}
                        </span>
                        <span className="text-neutral-700 font-bold">{listing.price_from ? `Rp ${listing.price_from.toLocaleString('id-ID')}` : 'Gratis'}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {activeTab === 'transit' && (
            <>
              <h2 className="font-display font-bold text-lg uppercase tracking-tight mb-4 text-neutral-900">Daftar Rute Transportasi</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {routesLoading ? (
                  <div className="col-span-full py-8 text-center text-neutral-500 text-xs">Memuat data...</div>
                ) : !routes || routes.length === 0 ? (
                  <div className="col-span-full py-12 text-center text-neutral-500 text-xs bg-neutral-50 rounded-none border border-neutral-200 border-dashed">
                    Belum ada rute transportasi lokal terdaftar.
                  </div>
                ) : (
                  routes.map((route: any) => (
                    <div key={route.id} className="bg-neutral-0 rounded-none border border-neutral-200 hover:border-neutral-900 p-4 shadow-xs hover:shadow-hard-sm">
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
                          <strong>Halte:</strong> {route.stops.map((s: any) => s.name).join(' → ') || 'Belum diisi'}
                        </p>
                        <div className="flex justify-between text-[9px] text-neutral-500 pt-1 border-t border-neutral-200">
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
              <h2 className="font-display font-bold text-lg uppercase tracking-tight mb-4 text-neutral-900">Daftar Landmark / POI Saya</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(() => {
                  const saved = localStorage.getItem('kotau_custom_pois')
                  const customPois = saved ? JSON.parse(saved) : []
                  
                  if (customPois.length === 0) {
                    return (
                      <div className="col-span-full py-12 text-center text-neutral-500 text-xs bg-neutral-50 rounded-none border border-neutral-200 border-dashed">
                        Belum ada landmark yang didaftarkan.
                      </div>
                    )
                  }

                  return customPois.map((poi: any) => (
                    <div key={poi.id} className="bg-neutral-0 rounded-none border border-neutral-200 hover:border-neutral-900 overflow-hidden shadow-xs hover:shadow-hard-sm flex flex-col">
                      <div className="h-28 bg-neutral-100 relative border-b border-neutral-200">
                        {poi.cover_image_url ? (
                          <img src={poi.cover_image_url} alt={poi.name} referrerPolicy="no-referrer" className="w-full h-full object-cover rounded-none" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Image className="text-3xl text-neutral-400" strokeWidth={2} />
                          </div>
                        )}
                        <span className="absolute top-2 left-2 px-2 py-0.5 bg-neutral-0 border border-neutral-900 text-neutral-900 text-[9px] font-bold uppercase rounded-none shadow-hard-sm">
                          {POI_CATEGORY_LABELS[poi.category as keyof typeof POI_CATEGORY_LABELS] || poi.category}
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
        </div>

      </div>
    </div>
  )
}
