import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/features/auth/useAuth'
import { useQuery } from '@tanstack/react-query'
import { fetchItineraries } from '@/lib/api/itinerary'
import { fetchSavedPOIs } from '@/lib/api/saved'
import { supabase } from '@/lib/supabase'
import { Bookmark, Building2, Calendar, Check, Eye, Map, Settings, Store, X } from 'lucide-react'

type ProfileTab = 'itinerary' | 'postingan' | 'bookmark' | 'listing'

interface UserTripCard {
  id: string
  city: string
  title: string
  duration: string
  stops: number
  views: string
  coverUrl?: string
}

export function AccountProfileView() {
  const { profile, user, refreshProfile } = useAuth()
  const [activeTab, setActiveTab] = useState<ProfileTab>('itinerary')
  const [showEditModal, setShowEditModal] = useState(false)
  const [editName, setEditName] = useState(profile?.full_name || '')
  const [editBio, setEditBio] = useState(profile?.bio || '')
  const [editLocation, setEditLocation] = useState(profile?.location || '')
  const [isSaving, setIsSaving] = useState(false)

  const { data: dbItineraries = [] } = useQuery({
    queryKey: ['itineraries'],
    queryFn: fetchItineraries,
    staleTime: 1000 * 60 * 5,
  })

  const { data: savedPOIs = [] } = useQuery({
    queryKey: ['saved-pois'],
    queryFn: fetchSavedPOIs,
    staleTime: 1000 * 60 * 5,
  })

  const userTrips: UserTripCard[] =
    dbItineraries.length > 0
      ? dbItineraries.map((it) => ({
          id: it.id,
          city: it.city || 'Indonesia',
          title: it.title,
          duration: `${it.duration_days || it.days?.length || 1} Hari`,
          stops: it.days?.reduce((acc, d) => acc + (d.items?.length || 0), 0) || 5,
          views: `${it.view_count || 120} views`,
          coverUrl: it.cover_image_url || undefined,
        }))
      : []

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile?.id) return
    setIsSaving(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: editName,
          bio: editBio,
          location: editLocation,
          updated_at: new Date().toISOString(),
        })
        .eq('id', profile.id)

      if (error) throw error
      await refreshProfile()
      setShowEditModal(false)
    } catch (err) {
      console.error('Error saving profile:', err)
      alert('Gagal menyimpan profil. Silakan coba lagi.')
    } finally {
      setIsSaving(false)
    }
  }

  const roleLabel =
    profile?.category === 'lc'
      ? 'LOCAL COMMUNITY'
      : profile?.category === 'lg'
      ? 'LOCAL GOVERNMENT'
      : 'TRAVELER'

  const RoleIcon =
    profile?.category === 'lg' ? Building2 : profile?.category === 'lc' ? Store : Check

  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Pengguna KotaU'
  const displayUsername = profile?.username || user?.email?.split('@')[0] || 'pengguna'

  return (
    <div className="w-full space-y-8">
      {/* ── 1. Profile Header Card (Figma Node 39:835) ── */}
      <section className="w-full bg-white border-4 border-neutral-900 shadow-hard-8 p-6 lg:p-8 flex flex-col lg:flex-row items-start justify-between gap-6 rounded-none">
        {/* Left: Avatar + Bio details */}
        <div className="flex flex-col sm:flex-row items-start gap-6 flex-1 min-w-0">
          {/* Large Avatar */}
          <div className="w-[96px] h-[96px] bg-bauhaus-blue border-4 border-neutral-900 shadow-hard-sm flex items-center justify-center text-3xl text-white font-black shrink-0 overflow-hidden rounded-none">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={displayName}
                className="w-full h-full object-cover"
              />
            ) : (
              displayName.charAt(0).toUpperCase()
            )}
          </div>

          {/* Details */}
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-2xl font-black uppercase tracking-tight text-neutral-900 leading-tight truncate">
              {displayName}
            </h2>
            <p className="text-xs font-bold text-neutral-600 uppercase tracking-wider mt-1">
              @{displayUsername} • {profile?.location || 'Indonesia'}
            </p>

            {/* Role Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-bauhaus-yellow border-2 border-neutral-900 shadow-hard-sm mt-3">
              <RoleIcon size={14} strokeWidth={2.5} className="text-neutral-900" />
              <span className="text-[10px] font-black text-neutral-900 uppercase tracking-widest">
                {roleLabel}
              </span>
            </div>

            {/* Bio Text */}
            <p className="text-xs font-medium text-neutral-800 leading-relaxed mt-4">
              {profile?.bio ||
                'Penikmat sejarah perkotaan dan kuliner legendaris Indonesia. Aktif mengeksplorasi rute dan destinasi lokal.'}
            </p>
          </div>
        </div>

        {/* Right: Geometric Stat Blocks + Edit Button */}
        <div className="flex flex-col items-start lg:items-end gap-4 shrink-0 w-full lg:w-auto">
          {/* 4 Stat Boxes */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full sm:w-auto">
            <div className="w-full sm:w-[96px] h-[68px] bg-neutral-50 border-2 border-neutral-900 shadow-hard-sm p-2 flex flex-col justify-center">
              <span className="font-display text-xl font-black text-bauhaus-blue leading-tight">
                {userTrips.length}
              </span>
              <span className="text-[9px] font-black text-neutral-900 tracking-widest uppercase mt-0.5">
                ITINERARY
              </span>
            </div>

            <div className="w-full sm:w-[96px] h-[68px] bg-neutral-50 border-2 border-neutral-900 shadow-hard-sm p-2 flex flex-col justify-center">
              <span className="font-display text-xl font-black text-bauhaus-blue leading-tight">
                0
              </span>
              <span className="text-[9px] font-black text-neutral-900 tracking-widest uppercase mt-0.5">
                POSTINGAN
              </span>
            </div>

            <div className="w-full sm:w-[96px] h-[68px] bg-neutral-50 border-2 border-neutral-900 shadow-hard-sm p-2 flex flex-col justify-center">
              <span className="font-display text-xl font-black text-bauhaus-blue leading-tight">
                12
              </span>
              <span className="text-[9px] font-black text-neutral-900 tracking-widest uppercase mt-0.5">
                PENGIKUT
              </span>
            </div>

            <div className="w-full sm:w-[96px] h-[68px] bg-neutral-50 border-2 border-neutral-900 shadow-hard-sm p-2 flex flex-col justify-center">
              <span className="font-display text-xl font-black text-bauhaus-blue leading-tight">
                8
              </span>
              <span className="text-[9px] font-black text-neutral-900 tracking-widest uppercase mt-0.5">
                MENGIKUTI
              </span>
            </div>
          </div>

          {/* Edit Profil Button */}
          <button
            type="button"
            onClick={() => {
              setEditName(displayName)
              setEditBio(profile?.bio || '')
              setEditLocation(profile?.location || '')
              setShowEditModal(true)
            }}
            className="h-[38px] px-4 bg-white border-2 border-neutral-900 text-neutral-900 text-xs font-black uppercase tracking-wider hover:bg-neutral-100 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none shadow-hard transition-all cursor-pointer flex items-center gap-2 self-start lg:self-end rounded-none"
          >
            <Settings size={15} strokeWidth={2.5} />
            <span>Edit Profil</span>
          </button>
        </div>
      </section>

      {/* ── 2. Profile Tabs (Figma Node 39:857 - 39:864) ── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setActiveTab('itinerary')}
          className={`h-[40px] px-4 text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer border-2 rounded-none flex items-center gap-2 ${
            activeTab === 'itinerary'
              ? 'bg-bauhaus-yellow border-neutral-900 text-neutral-900 shadow-hard-sm'
              : 'bg-white border-neutral-900 text-neutral-800 hover:bg-neutral-100'
          }`}
        >
          <Map size={15} strokeWidth={2.5} />
          <span>Itinerary Saya ({userTrips.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('bookmark')}
          className={`h-[40px] px-4 text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer border-2 rounded-none flex items-center gap-2 ${
            activeTab === 'bookmark'
              ? 'bg-bauhaus-yellow border-neutral-900 text-neutral-900 shadow-hard-sm'
              : 'bg-white border-neutral-900 text-neutral-800 hover:bg-neutral-100'
          }`}
        >
          <Bookmark size={15} strokeWidth={2.5} />
          <span>Tersimpan / Bookmark ({savedPOIs.length})</span>
        </button>

        {profile?.category === 'lc' && (
          <button
            type="button"
            onClick={() => setActiveTab('listing')}
            className={`h-[40px] px-4 text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer border-2 rounded-none flex items-center gap-2 ${
              activeTab === 'listing'
                ? 'bg-bauhaus-yellow border-neutral-900 text-neutral-900 shadow-hard-sm'
                : 'bg-white border-neutral-900 text-neutral-800 hover:bg-neutral-100'
            }`}
          >
            <Store size={15} strokeWidth={2.5} />
            <span>Listing Usaha Saya</span>
          </button>
        )}
      </div>

      {/* ── 3. Tab Content Grid (Figma Node 39:865 - 39:885) ── */}
      <section>
        {activeTab === 'itinerary' && (
          <div>
            {userTrips.length === 0 ? (
              <div className="p-8 text-center bg-white border-4 border-neutral-900 shadow-hard-8">
                <p className="text-neutral-600 text-xs font-bold uppercase tracking-wider">
                  Belum ada itinerary yang Anda buat.
                </p>
                <Link
                  to="/itinerary"
                  className="inline-flex mt-4 h-[38px] px-5 bg-bauhaus-yellow border-2 border-neutral-900 text-neutral-900 text-xs font-black uppercase tracking-widest items-center justify-center shadow-hard hover:bg-bauhaus-yellow/90 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all rounded-none"
                >
                  + Buat Itinerary Pertama
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {userTrips.map((trip) => (
                  <div
                    key={trip.id}
                    className="bg-white border-4 border-neutral-900 shadow-hard-8 flex flex-col justify-between overflow-hidden group hover:-translate-y-1 transition-transform rounded-none"
                  >
                    {/* Thumb */}
                    <div className="h-[140px] bg-neutral-200 border-b-2 border-neutral-900 overflow-hidden">
                      {trip.coverUrl ? (
                        <img
                          src={trip.coverUrl}
                          alt={trip.title}
                          className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-bauhaus-blue bg-neutral-100">
                          <Map size={32} strokeWidth={2} />
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-[11px] font-black text-bauhaus-blue uppercase tracking-widest">
                          {trip.city}
                        </p>
                        <h4 className="font-display text-base font-black uppercase tracking-tight text-neutral-900 leading-snug mt-0.5 line-clamp-1">
                          {trip.title}
                        </h4>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600 mt-2 font-bold uppercase tracking-wider">
                          <span className="flex items-center gap-1">
                            <Calendar size={13} strokeWidth={2} />
                            <span>{trip.duration}</span>
                          </span>
                          <span>•</span>
                          <span>{trip.stops} Stops</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Eye size={13} strokeWidth={2} />
                            <span>{trip.views}</span>
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t-2 border-neutral-900">
                        <Link
                          to="/itinerary"
                          className="inline-flex h-[34px] px-4 bg-bauhaus-blue border-2 border-neutral-900 text-white text-xs font-black uppercase tracking-wider items-center justify-center shadow-hard hover:bg-bauhaus-blue/90 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all rounded-none"
                        >
                          Kelola Rute
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'bookmark' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {savedPOIs.length > 0 ? (
              savedPOIs.map((poi) => (
                <div
                  key={poi.id}
                  className="bg-white border-4 border-neutral-900 p-3 shadow-hard-sm rounded-none flex flex-col justify-between"
                >
                  <div className="h-[100px] bg-neutral-200 border-2 border-neutral-900 mb-2 overflow-hidden">
                    {poi.cover_image_url ? (
                      <img
                        src={poi.cover_image_url}
                        alt={poi.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-neutral-400">
                        <Map size={24} />
                      </div>
                    )}
                  </div>
                  <h5 className="font-display font-black text-xs uppercase tracking-tight text-neutral-900 truncate">
                    {poi.name}
                  </h5>
                  <p className="text-[10px] text-bauhaus-blue font-black uppercase tracking-wider mt-0.5">
                    {poi.category}
                  </p>
                </div>
              ))
            ) : (
              <div className="col-span-full p-8 text-center bg-white border-4 border-neutral-900 shadow-hard-8">
                <p className="text-neutral-600 text-xs font-bold uppercase tracking-wider">
                  Belum ada destinasi tersimpan di profil Anda.
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'listing' && (
          <div className="bg-white border-4 border-neutral-900 shadow-hard-8 p-6 space-y-4 rounded-none">
            <h4 className="font-display text-lg font-black uppercase tracking-tight text-neutral-900">
              Listing Usaha & Kemitraan Lokal
            </h4>
            <div className="p-4 bg-bauhaus-yellow/10 border-2 border-neutral-900 shadow-hard-sm">
              <div className="flex items-center gap-2">
                <Store size={18} strokeWidth={2.5} className="text-neutral-900" />
                <p className="text-xs font-black uppercase tracking-wider text-neutral-900">
                  Dashboard Mitra Komunitas Lokal
                </p>
              </div>
              <p className="text-xs text-neutral-700 mt-2 font-medium">
                Kelola daftar kuliner, penginapan, atau rental Anda melalui Dashboard Mitra.
              </p>
              <Link
                to="/dashboard-lc"
                className="inline-flex mt-4 h-[34px] px-4 bg-bauhaus-blue border-2 border-neutral-900 text-white text-xs font-black uppercase tracking-widest hover:bg-bauhaus-blue/90 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none shadow-hard-sm transition-all rounded-none"
              >
                Buka Dashboard Mitra LC →
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* ── Edit Profile Modal ── */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white border-4 border-neutral-900 shadow-hard-8 p-6 rounded-none">
            <div className="flex items-center justify-between mb-4 pb-2 border-b-2 border-neutral-900">
              <h3 className="font-display text-lg font-black uppercase tracking-tight text-neutral-900">
                Edit Profil Pengguna
              </h3>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="text-neutral-900 hover:text-bauhaus-red p-1 cursor-pointer flex items-center justify-center"
              >
                <X size={18} strokeWidth={2.5} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-[11px] font-black text-neutral-900 uppercase tracking-widest mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-[40px] px-3 bg-neutral-50 border-2 border-neutral-900 text-xs font-bold text-neutral-900 focus:outline-none focus:bg-white shadow-hard-sm rounded-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-black text-neutral-900 uppercase tracking-widest mb-1">
                  Lokasi / Kota Asal
                </label>
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  placeholder="Contoh: Magelang, Indonesia"
                  className="w-full h-[40px] px-3 bg-neutral-50 border-2 border-neutral-900 text-xs font-bold text-neutral-900 focus:outline-none focus:bg-white shadow-hard-sm rounded-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-black text-neutral-900 uppercase tracking-widest mb-1">
                  Bio / Deskripsi Profil
                </label>
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  rows={3}
                  className="w-full p-3 bg-neutral-50 border-2 border-neutral-900 text-xs font-bold text-neutral-900 focus:outline-none focus:bg-white shadow-hard-sm resize-none rounded-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t-2 border-neutral-900">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="h-[36px] px-4 bg-white border-2 border-neutral-900 text-neutral-900 text-xs font-black uppercase tracking-wider hover:bg-neutral-100 active:translate-x-[1px] active:translate-y-[1px] active:shadow-none shadow-hard-sm cursor-pointer rounded-none"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="h-[36px] px-5 bg-bauhaus-yellow border-2 border-neutral-900 text-neutral-900 text-xs font-black uppercase tracking-widest hover:bg-bauhaus-yellow/90 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none shadow-hard disabled:opacity-50 cursor-pointer rounded-none"
                >
                  {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
