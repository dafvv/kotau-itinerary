import { useState } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import type { FeedPost } from './mockFeedData'
import { Image, Map, MapPin, User, X } from 'lucide-react'


interface FeedComposerProps {
  onPostCreated: (newPost: FeedPost) => void
}

export function FeedComposer({ onPostCreated }: FeedComposerProps) {
  const { profile } = useAuth()
  const [caption, setCaption] = useState('')
  const [showPhotoInput, setShowPhotoInput] = useState(false)
  const [photoUrl, setPhotoUrl] = useState('')
  const [attachedItineraryTitle, setAttachedItineraryTitle] = useState('')
  const [showItinPicker, setShowItinPicker] = useState(false)
  const [attachedPoiName, setAttachedPoiName] = useState('')
  const [showPoiPicker, setShowPoiPicker] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!caption.trim()) return

    const newPost: FeedPost = {
      id: `post-${Date.now()}`,
      author_id: profile?.id || 'current-user',
      author_name: profile?.full_name || 'Budi Pratama',
      author_handle: `@${profile?.username || 'budipratama'}`,
      author_avatar: profile?.avatar_url || undefined,
      author_city: profile?.location || 'Yogyakarta',
      time_ago: 'Baru saja',
      is_following: false,
      caption: caption.trim(),
      image_url:
        photoUrl ||
        (showPhotoInput
          ? 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1000&q=80'
          : undefined),
      attached_itinerary: attachedItineraryTitle
        ? {
            id: `it-${Date.now()}`,
            title: attachedItineraryTitle,
            destinationCount: 5,
            duration: '2 Hari',
            city: profile?.location || 'Yogyakarta',
          }
        : undefined,
      like_count: 0,
      is_liked: false,
      comment_count: 0,
      comments: [],
      created_at: new Date().toISOString(),
      category_tag: attachedItineraryTitle
        ? 'itinerary'
        : attachedPoiName
        ? 'poi'
        : 'general',
    }

    onPostCreated(newPost)
    setCaption('')
    setPhotoUrl('')
    setShowPhotoInput(false)
    setAttachedItineraryTitle('')
    setShowItinPicker(false)
    setAttachedPoiName('')
    setShowPoiPicker(false)
  }

  const SAMPLE_ITINERARIES = [
    'Magelang Sunrise & Heritage 2D1N',
    'Eksplorasi Budaya & Kuliner Yogyakarta 3D2N',
    'Jelajah Kopi & Art Space Bandung',
    'Rute Angkot Kuliner Pasar Gede Solo',
  ]

  const SAMPLE_POIS = [
    'Keraton Ngayogyakarta Hadiningrat',
    'Candi Borobudur',
    'Punthuk Setumbu Sunrise Point',
    'Kawasan Wisata Malioboro',
  ]

  return (
    <div className="w-full bg-white border border-[#d3cdcf] shadow-[3px_3px_0px_0px_#131010] p-4 mb-6">
      <form onSubmit={handleSubmit}>
        <div className="flex gap-3 items-start">
          {/* Avatar */}
          <div className="w-[40px] h-[40px] bg-[#e9ebfa] border border-[#021f94] flex items-center justify-center text-[16px] text-[#021f94] font-bold shrink-0 overflow-hidden">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.full_name || 'User'}
                className="w-full h-full object-cover"
              />
            ) : profile?.username ? (
              profile.username.charAt(0).toUpperCase()
            ) : (
              <User size={18} strokeWidth={1.5} />
            )}
          </div>

          {/* Textarea Input Box */}
          <div className="flex-1">
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Bagikan cerita, foto perjalanan, atau tautkan itinerary-mu..."
              rows={2}
              className="w-full p-2.5 bg-[#f5f2f3] border border-[#d3cdcf] text-[#131010] placeholder:text-[#6e6567] text-[12px] focus:outline-none focus:border-[#021f94] resize-none font-normal"
            />
          </div>
        </div>

        {/* Attachment Indicators */}
        {(showPhotoInput || attachedItineraryTitle || attachedPoiName) && (
          <div className="mt-2 pl-12 space-y-2">
            {showPhotoInput && (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="URL Foto (opsional, kosongkan untuk foto sampel)..."
                  className="flex-1 px-2.5 py-1 text-[11px] bg-[#f5f2f3] border border-[#d3cdcf] focus:outline-none focus:border-[#021f94]"
                />
                <button
                  type="button"
                  onClick={() => setShowPhotoInput(false)}
                  className="text-[#6e6567] hover:text-[#131010] p-0.5 cursor-pointer flex items-center justify-center"
                >
                  <X size={13} strokeWidth={1.5} />
                </button>
              </div>
            )}

            {attachedItineraryTitle && (
              <div className="flex items-center justify-between px-2.5 py-1 bg-[#fdf0e4] border border-[#de7014] text-[11px] text-[#131010] font-bold">
                <span className="flex items-center gap-1.5">
                  <Map size={14} strokeWidth={1.5} className="text-[#de7014]" />
                  <span>Tertaut: {attachedItineraryTitle}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setAttachedItineraryTitle('')}
                  className="text-[#de7014] hover:text-[#9c4c0c] ml-2 cursor-pointer p-0.5"
                >
                  <X size={13} strokeWidth={1.5} />
                </button>
              </div>
            )}

            {attachedPoiName && (
              <div className="flex items-center justify-between px-2.5 py-1 bg-[#e9ebfa] border border-[#021f94] text-[11px] text-[#021f94] font-bold">
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} strokeWidth={1.5} className="text-[#021f94]" />
                  <span>Check-in POI: {attachedPoiName}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setAttachedPoiName('')}
                  className="text-[#021f94] hover:text-[#011366] ml-2 cursor-pointer p-0.5"
                >
                  <X size={13} strokeWidth={1.5} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Pickers dropdowns */}
        {showItinPicker && (
          <div className="mt-2 pl-12 p-2 bg-[#f5f2f3] border border-[#d3cdcf] space-y-1">
            <p className="text-[10px] font-bold text-[#6e6567] uppercase">Pilih Itinerary untuk Ditautkan:</p>
            {SAMPLE_ITINERARIES.map((title) => (
              <button
                key={title}
                type="button"
                onClick={() => {
                  setAttachedItineraryTitle(title)
                  setShowItinPicker(false)
                }}
                className="w-full text-left px-2 py-1 text-[11px] font-medium text-[#131010] hover:bg-[#e9ebfa] hover:text-[#021f94] transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Map size={14} strokeWidth={1.5} />
                <span>{title}</span>
              </button>
            ))}
          </div>
        )}

        {showPoiPicker && (
          <div className="mt-2 pl-12 p-2 bg-[#f5f2f3] border border-[#d3cdcf] space-y-1">
            <p className="text-[10px] font-bold text-[#6e6567] uppercase">Pilih Destinasi POI:</p>
            {SAMPLE_POIS.map((poi) => (
              <button
                key={poi}
                type="button"
                onClick={() => {
                  setAttachedPoiName(poi)
                  setShowPoiPicker(false)
                }}
                className="w-full text-left px-2 py-1 text-[11px] font-medium text-[#131010] hover:bg-[#e9ebfa] hover:text-[#021f94] transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <MapPin size={14} strokeWidth={1.5} />
                <span>{poi}</span>
              </button>
            ))}
          </div>
        )}

        {/* Bottom Actions Bar */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#d3cdcf] pl-12">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setShowPhotoInput((v) => !v)}
              className={`h-[28px] px-3 bg-[#f5f2f3] border border-[#131010] text-[#131010] text-[12px] font-bold hover:bg-[#e8e4e5] transition-colors cursor-pointer flex items-center gap-1.5 ${
                showPhotoInput ? 'bg-[#e9ebfa] text-[#021f94]' : ''
              }`}
            >
              <Image size={14} strokeWidth={1.5} />
              <span>Foto</span>
            </button>

            <button
              type="button"
              onClick={() => setShowItinPicker((v) => !v)}
              className={`h-[28px] px-3 bg-[#f5f2f3] border border-[#131010] text-[#131010] text-[12px] font-bold hover:bg-[#e8e4e5] transition-colors cursor-pointer flex items-center gap-1.5 ${
                attachedItineraryTitle ? 'bg-[#fdf0e4] text-[#de7014]' : ''
              }`}
            >
              <Map size={14} strokeWidth={1.5} />
              <span>Tag Itinerary</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPoiPicker((v) => !v)}
              className={`h-[28px] px-3 bg-[#f5f2f3] border border-[#131010] text-[#131010] text-[12px] font-bold hover:bg-[#e8e4e5] transition-colors cursor-pointer flex items-center gap-1.5 ${
                attachedPoiName ? 'bg-[#e9ebfa] text-[#021f94]' : ''
              }`}
            >
              <MapPin size={14} strokeWidth={1.5} />
              <span>Tag POI</span>
            </button>
          </div>

          <button
            type="submit"
            disabled={!caption.trim()}
            className="h-[28px] px-5 bg-[#021f94] border border-[#131010] text-white text-[13px] font-bold hover:bg-[#1b2aa0] active:bg-[#011a7d] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Posting
          </button>
        </div>
      </form>
    </div>
  )
}
