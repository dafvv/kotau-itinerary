import { useState, useEffect } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { MOCK_ITINERARY, MOCK_POIS } from '@/data/mockData'
import { POI_CATEGORY_LABELS } from '@/types/poi'
import type { POIMarker } from '@/types/poi'

type ProfileTab = 'itinerary' | 'disimpan' | 'artikel'

/** Inline POI Detail Modal — shown when a saved destination card is clicked */
function SavedPOIDetailModal({
  poi,
  onClose,
}: {
  poi: POIMarker
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 pointer-events-auto">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />
      {/* Card */}
      <div className="relative w-full max-w-md bg-surface-card border border-border rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-300">
        {/* Cover Image */}
        <div className="relative h-48 bg-surface-secondary">
          {poi.cover_image_url ? (
            <img src={poi.cover_image_url} alt={poi.name} className="w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-text-muted">
              <span className="material-symbols-outlined text-[64px]">landscape</span>
            </div>
          )}
          {/* Category Badge */}
          <span className="absolute top-3 left-3 px-2.5 py-1 bg-black/50 backdrop-blur text-white text-[10px] font-bold uppercase tracking-wider rounded-full">
            {POI_CATEGORY_LABELS[poi.category]}
          </span>
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 backdrop-blur text-white flex items-center justify-center hover:bg-black/70 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Body */}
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

          {/* Tags / coords placeholder */}
          <div className="flex items-center gap-1.5 text-xs text-text-secondary mb-4">
            <span className="material-symbols-outlined text-[14px]">location_on</span>
            <span>Yogyakarta, Indonesia</span>
          </div>

          {/* Actions */}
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

export function ProfilePage() {
  const { profile, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Read navigation state so WriteArticlePage's Batal/publish can open the right tab
  const initialTab: ProfileTab = (location.state as any)?.tab ?? 'itinerary'
  const [activeTab, setActiveTab] = useState<ProfileTab>(initialTab)
  const [selectedPOI, setSelectedPOI] = useState<POIMarker | null>(null)

  // Sync tab if navigation state changes (e.g. browser back/forward)
  useEffect(() => {
    const tab = (location.state as any)?.tab
    if (tab) setActiveTab(tab)
  }, [location.state])

  if (!isAuthenticated) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4">
        <h2 className="font-display font-black text-2xl text-text-primary mb-4">Akses Ditolak</h2>
        <p className="text-text-secondary mb-6">Silakan login untuk melihat profil Anda.</p>
        <Link to="/auth" className="px-6 py-2 bg-brand-blue text-white font-bold rounded-full">Login</Link>
      </div>
    )
  }

  const roleLabels: Record<string, string> = {
    traveler: 'Traveler',
    lc: 'Local Community',
    lg: 'Local Government',
  }

  const savedListings = MOCK_POIS.slice(0, 3)

  const tabs: { id: ProfileTab; label: string; icon: string }[] = [
    { id: 'itinerary', label: 'Itinerary', icon: 'route' },
    { id: 'disimpan',  label: 'Disimpan',  icon: 'bookmark' },
    { id: 'artikel',   label: 'Artikel',   icon: 'article' },
  ]

  return (
    <div className="w-full h-full overflow-y-auto bg-surface pb-24 md:pb-8">

      {/* POI Detail Modal */}
      {selectedPOI && (
        <SavedPOIDetailModal poi={selectedPOI} onClose={() => setSelectedPOI(null)} />
      )}

      {/* ── Back Button ─ */}
      <button
        onClick={() => navigate(-1)}
        className="absolute top-6 left-4 z-20 w-10 h-10 rounded-full bg-surface-card/80 backdrop-blur-xl border border-border shadow-sm flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-surface-secondary transition-all duration-200 cursor-pointer"
        aria-label="Kembali"
      >
        <span className="material-symbols-outlined text-[20px]">arrow_back</span>
      </button>

      {/* ── Profile Banner ─ */}
      <div className="relative w-full h-48 bg-brand-blue/10 border-b border-border">
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(0,0,0,0.15) 1px, transparent 0)',
            backgroundSize: '16px 16px',
          }}
        />
        <div className="absolute -bottom-12 left-6 md:left-12 flex items-end gap-4">
          <div className="w-24 h-24 bg-surface rounded-full border-4 border-surface shadow-md overflow-hidden flex items-center justify-center">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt={profile.username} className="w-full h-full object-cover" />
            ) : (
              <span className="material-symbols-outlined text-[48px] text-brand-blue">person</span>
            )}
          </div>
          <div className="mb-2">
            <h1 className="font-display font-black text-3xl text-text-primary leading-none">
              {profile?.username || 'User'}
            </h1>
            <span className="inline-block mt-1 px-2.5 py-1 bg-brand-blue text-white text-[10px] font-bold uppercase tracking-widest rounded shadow-sm">
              {profile?.category ? roleLabels[profile.category] : 'Traveler'}
            </span>
          </div>
        </div>
      </div>

      {/* ── Sticky Section Tabs ─ */}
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

      {/* ── Section Content ─ */}
      <div className="px-6 md:px-12 max-w-5xl mx-auto pt-8 flex flex-col gap-12">

        {/* Itinerary Section */}
        {activeTab === 'itinerary' && (
          <section id="itinerary">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-black text-xl text-text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-brand-blue">route</span>
                Itinerary Saya
              </h2>
              <Link to="/itinerary" className="text-sm font-bold text-brand-blue hover:underline">Buat Baru</Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[MOCK_ITINERARY].map((itin: any) => (
                <Link key={itin.id} to="/itinerary" className="block group">
                  <div className="bg-surface-card border border-border rounded-2xl p-4 shadow-sm group-hover:border-brand-blue/50 group-hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-text-primary group-hover:text-brand-blue transition-colors line-clamp-1">
                        {itin.title}
                      </h3>
                      <span className="text-xs font-bold text-text-secondary">{itin.duration_days} Hari</span>
                    </div>
                    <p className="text-xs text-text-secondary">
                      {itin.visibility === 'public' ? 'Publik' : 'Privat'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Saved Listings Section */}
        {activeTab === 'disimpan' && (
          <section id="disimpan">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-black text-xl text-text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-accent-yellow">bookmark</span>
                Disimpan
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {savedListings.map((poi) => (
                // Use button instead of Link — opens an in-page modal
                <button
                  key={poi.id}
                  onClick={() => setSelectedPOI(poi)}
                  className="text-left group cursor-pointer"
                >
                  <div className="bg-surface-card border border-border rounded-2xl overflow-hidden shadow-sm group-hover:border-brand-blue/50 group-hover:shadow-md transition-all flex flex-col h-full">
                    <div className="h-24 w-full bg-surface-secondary relative">
                      {poi.cover_image_url ? (
                        <img src={poi.cover_image_url} alt={poi.name} className="w-full h-full object-cover" />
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
          </section>
        )}

        {/* Articles Section */}
        {activeTab === 'artikel' && (
          <section id="artikel">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-black text-xl text-text-primary flex items-center gap-2">
                <span className="material-symbols-outlined" style={{ color: '#22c55e' }}>article</span>
                Artikel Saya
              </h2>
              <Link to="/write-article" state={{ returnTo: '/profile' }} className="text-sm font-bold text-brand-blue hover:underline">Tulis Baru</Link>
            </div>
            <div className="p-8 text-center bg-surface-secondary/50 border border-border border-dashed rounded-2xl">
              <p className="text-text-secondary text-sm">Belum ada artikel yang ditulis.</p>
            </div>
          </section>
        )}

      </div>
    </div>
  )
}
