import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Calendar, MapPin, Route } from 'lucide-react'
import { fetchItineraryById, isValidUuid } from '@/lib/api/itinerary'
import { DEFAULT_IMAGE_FALLBACK, handleImageError } from '@/lib/imageFallback'

interface EmbeddedItineraryCardProps {
  itineraryId: string
  fallbackCaption?: string
}

export function EmbeddedItineraryCard({
  itineraryId,
  fallbackCaption,
}: EmbeddedItineraryCardProps) {
  const { data: itinerary, isLoading } = useQuery({
    queryKey: ['itinerary-preview', itineraryId],
    queryFn: () => fetchItineraryById(itineraryId),
    enabled: isValidUuid(itineraryId),
    staleTime: 1000 * 60 * 5,
  })

  if (isLoading) {
    return (
      <div className="my-8 h-28 rounded-[26px] bg-field animate-pulse" />
    )
  }

  if (!itinerary) {
    return (
      <div className="my-8 p-6 rounded-[26px] bg-paper crest-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-12 h-12 rounded-[16px] bg-field text-crest-gold flex items-center justify-center shrink-0">
            <Route size={20} strokeWidth={1.85} />
          </div>
          <div className="min-w-0 space-y-0.5">
            <p className="crest-label">
              Rute Terkait
            </p>
            <p className="font-display text-lg font-black text-ink-900 truncate">
              {fallbackCaption || 'Lihat Itinerary Perjalanan'}
            </p>
          </div>
        </div>
        <Link
          to={`/itinerary/${itineraryId}`}
          className="inline-flex items-center justify-center h-10 px-5 rounded-[14px] bg-primary-600 hover:bg-primary-700 text-white text-[13px] font-extrabold font-display shadow-xs transition-colors shrink-0 self-start sm:self-auto"
        >
          Buka Itinerary
        </Link>
      </div>
    )
  }

  const stopsCount = itinerary.days.reduce((sum, day) => sum + day.items.length, 0)
  const daysTotal = itinerary.duration_days || itinerary.days.length || 1

  return (
    <Link
      to={`/itinerary/${itinerary.id}`}
      className="my-8 p-6 rounded-[26px] bg-paper crest-hairline hover:shadow-md hover:-translate-y-0.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all group shadow-xs"
    >
      <div className="flex items-center gap-4 min-w-0">
        <div className="w-16 h-16 rounded-[18px] overflow-hidden bg-field shrink-0">
          <img
            src={itinerary.cover_image_url || DEFAULT_IMAGE_FALLBACK}
            alt={itinerary.title}
            referrerPolicy="no-referrer"
            onError={handleImageError}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="min-w-0 space-y-1">
          <p className="crest-label">
            Rute Perjalanan Tersemat
          </p>
          <p className="font-display text-lg font-black text-ink-900 truncate group-hover:text-primary-700 transition-colors">
            {itinerary.title}
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[13px] text-ink-500 tabular-nums">
            <span className="inline-flex items-center gap-1">
              <MapPin size={13} strokeWidth={1.85} className="text-crest-gold" />
              <span>{itinerary.city || 'Indonesia'}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar size={13} strokeWidth={1.85} />
              <span>
                {daysTotal} Hari • {stopsCount} Titik
              </span>
            </span>
          </div>
        </div>
      </div>

      <span className="inline-flex items-center justify-center h-10 px-5 rounded-[14px] bg-primary-600 group-hover:bg-primary-700 text-white text-[13px] font-extrabold font-display shadow-xs transition-colors shrink-0 self-start sm:self-auto">
        Buka Itinerary
      </span>
    </Link>
  )
}
