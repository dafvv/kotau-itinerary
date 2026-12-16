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
      <div className="my-6 h-24 rounded-3xl border border-pastel-butter-border bg-pastel-butter/40 animate-pulse" />
    )
  }

  if (!itinerary) {
    return (
      <div className="my-6 p-5 rounded-3xl bg-pastel-butter/55 border border-pastel-butter-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-surface-card text-pastel-butter-ink border border-pastel-butter-border flex items-center justify-center shrink-0">
            <Route size={18} strokeWidth={1.85} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold font-ui-round text-pastel-butter-ink uppercase tracking-wide">
              Rute Terkait
            </p>
            <p className="font-display text-sm font-semibold text-ink-900 truncate">
              {fallbackCaption || 'Lihat Itinerary Perjalanan'}
            </p>
          </div>
        </div>
        <Link
          to={`/itinerary/${itineraryId}`}
          className="inline-flex items-center justify-center h-9 px-4 rounded-full bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold font-ui-round shadow-xs transition-colors shrink-0 self-start sm:self-auto"
        >
          Lihat Itinerary
        </Link>
      </div>
    )
  }

  const stopsCount = itinerary.days.reduce((sum, day) => sum + day.items.length, 0)
  const daysTotal = itinerary.duration_days || itinerary.days.length || 1

  return (
    <Link
      to={`/itinerary/${itinerary.id}`}
      className="my-6 p-5 rounded-3xl bg-pastel-butter/55 hover:bg-pastel-butter/80 border border-pastel-butter-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors group"
    >
      <div className="flex items-center gap-4 min-w-0">
        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-surface-card border border-pastel-butter-border shrink-0">
          <img
            src={itinerary.cover_image_url || DEFAULT_IMAGE_FALLBACK}
            alt={itinerary.title}
            referrerPolicy="no-referrer"
            onError={handleImageError}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="min-w-0 space-y-1">
          <p className="text-[11px] font-semibold font-ui-round text-pastel-butter-ink uppercase tracking-wide">
            Rute Perjalanan Tersemat
          </p>
          <p className="font-display text-base font-semibold text-ink-900 truncate group-hover:text-primary-700 transition-colors">
            {itinerary.title}
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-ink-600 tabular-nums">
            <span className="inline-flex items-center gap-1">
              <MapPin size={12} strokeWidth={1.85} className="text-pastel-butter-ink" />
              <span>{itinerary.city || 'Indonesia'}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar size={12} strokeWidth={1.85} />
              <span>
                {daysTotal} Hari • {stopsCount} Titik
              </span>
            </span>
          </div>
        </div>
      </div>

      <span className="inline-flex items-center justify-center h-9 px-4 rounded-full bg-primary-600 group-hover:bg-primary-700 text-white text-xs font-semibold font-ui-round shadow-xs transition-colors shrink-0 self-start sm:self-auto">
        Lihat Itinerary
      </span>
    </Link>
  )
}
