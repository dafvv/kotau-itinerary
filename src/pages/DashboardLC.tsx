import { useState } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchListings, createListing } from '@/lib/api/listings'
import type { CreateListingPayload, ListingType } from '@/types/listing'
import { LISTING_TYPE_LABELS } from '@/types/listing'

export function DashboardLC() {
  const { isAuthenticated, profile } = useAuth()
  const queryClient = useQueryClient()
  
  const [showForm, setShowForm] = useState(false)
  
  // Form states
  const [name, setName] = useState('')
  const [type, setType] = useState<ListingType>('accommodation')
  const [address, setAddress] = useState('')
  const [priceFrom, setPriceFrom] = useState('')

  const { data: listings, isLoading } = useQuery({
    queryKey: ['listings'],
    queryFn: fetchListings,
    enabled: isAuthenticated
  })

  const mutation = useMutation({
    mutationFn: (payload: CreateListingPayload) => createListing(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listings'] })
      setShowForm(false)
      // Reset form
      setName('')
      setAddress('')
      setPriceFrom('')
    }
  })

  if (!isAuthenticated || profile?.category !== 'lc' && profile?.category !== 'traveler') {
    // Note: Checking for traveler just for testing purposes so we can view it
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
        <h2 className="font-display text-3xl font-black text-text-primary mb-4">Akses Terbatas</h2>
        <p className="text-text-secondary">Halaman ini khusus untuk Local Community (Mitra Lokal).</p>
      </div>
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const payload: CreateListingPayload = {
      owner_id: profile.id,
      name,
      type,
      description: null,
      address,
      city: 'Yogyakarta', // Default for demo
      location: { type: 'Point', coordinates: [110.3695, -7.7956] },
      cover_image_url: null,
      images: [],
      price_range: 'budget',
      price_from: parseInt(priceFrom) || 0,
      price_unit: null,
      contact_phone: null,
      contact_whatsapp: null,
      contact_email: null,
      contact_instagram: null,
      operating_hours: null,
      amenities: [],
      is_active: true,
      metadata: {},
    }
    
    mutation.mutate(payload)
  }

  return (
    <div className="w-full max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 pt-4 lg:pt-6 min-h-[calc(100vh-64px)]">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-black text-3xl text-text-primary mb-2">
            Dashboard Mitra Lokal
          </h1>
          <p className="text-text-secondary">Kelola usahamu dan jangkau lebih banyak traveler.</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="px-6 py-3 bg-brand-blue text-white rounded-full font-bold hover:bg-brand-blue/90 transition-transform flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[20px]">{showForm ? 'close' : 'add'}</span>
          {showForm ? 'Batal' : 'Tambah Usaha'}
        </button>
      </div>

      {showForm && (
        <div className="bg-surface-card border border-border rounded-2xl p-6 mb-8 animate-fade-up shadow-sm">
          <h2 className="font-display font-black text-xl mb-4">Form Pendaftaran Usaha</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="text-sm font-bold text-text-primary">Nama Usaha</label>
              <input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-border bg-surface focus:border-brand-blue focus:outline-none" />
            </div>
            
            <div className="space-y-1">
              <label className="text-sm font-bold text-text-primary">Kategori</label>
              <select value={type} onChange={e => setType(e.target.value as ListingType)} className="w-full px-4 py-3 rounded-xl border border-border bg-surface focus:border-brand-blue focus:outline-none">
                {Object.entries(LISTING_TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1 md:col-span-2">
              <label className="text-sm font-bold text-text-primary">Alamat Lengkap</label>
              <input required type="text" value={address} onChange={e => setAddress(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-border bg-surface focus:border-brand-blue focus:outline-none" />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-bold text-text-primary">Harga Mulai Dari (Rp)</label>
              <input required type="number" value={priceFrom} onChange={e => setPriceFrom(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-border bg-surface focus:border-brand-blue focus:outline-none" />
            </div>

            <div className="md:col-span-2 pt-4 flex justify-end border-t border-border/50">
              <button disabled={mutation.isPending} type="submit" className="px-8 py-3 bg-brand-blue text-white rounded-full font-bold hover:bg-brand-blue/90 transition-transform">
                {mutation.isPending ? 'Menyimpan...' : 'Simpan Usaha'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div>
        <h2 className="font-display font-black text-xl mb-4">Usaha Terdaftar</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            <div className="col-span-full py-8 text-center text-text-secondary">Memuat data...</div>
          ) : listings?.length === 0 ? (
            <div className="col-span-full py-8 text-center text-text-secondary bg-surface rounded-2xl border border-border">
              Belum ada usaha yang didaftarkan.
            </div>
          ) : (
            listings?.map(listing => (
              <div key={listing.id} className="bg-surface rounded-xl border border-border p-4 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded bg-brand-blue/10 text-brand-blue flex items-center justify-center">
                    <span className="material-symbols-outlined">storefront</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-text-primary">{listing.name}</h3>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-text-secondary">{LISTING_TYPE_LABELS[listing.type]}</p>
                  </div>
                </div>
                <p className="text-sm text-text-secondary line-clamp-1 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">location_on</span>
                  {listing.address}
                </p>
                <div className="mt-4 pt-3 border-t border-border/50 flex justify-between items-center text-xs">
                  <span className={`font-bold ${listing.is_active ? 'text-accent-green' : 'text-text-muted'}`}>
                    {listing.is_active ? 'Aktif' : 'Non-aktif'}
                  </span>
                  <span className="text-text-muted">{listing.save_count} disave</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
