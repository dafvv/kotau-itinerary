import type { POIMarker } from '@/types/poi'
import { POI_CATEGORY_COLORS, POI_CATEGORY_LABELS } from '@/types/poi'
import { handleImageError } from '@/lib/imageFallback'
import { MapPin, Star } from 'lucide-react'

interface POIPopupProps {
  poi: POIMarker
  onSelectDetail?: (poi: POIMarker) => void
}

/**
 * POI Popup content for Leaflet map markers.
 * Rendered inside a Leaflet Popup with Warm Editorial styling.
 */
export function POIPopup({ poi, onSelectDetail }: POIPopupProps) {
  const categoryColor = POI_CATEGORY_COLORS[poi.category]
  const categoryLabel = POI_CATEGORY_LABELS[poi.category]

  return (
    <div className="w-[248px] bg-surface-card text-stone-900">
      {poi.cover_image_url && (
        <div className="aspect-[16/10] w-full overflow-hidden bg-stone-100">
          <img
            src={poi.cover_image_url}
            alt={`Foto ${poi.name}`}
            referrerPolicy="no-referrer"
            onError={handleImageError}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
      )}

      <div className="p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium text-white"
            style={{ backgroundColor: categoryColor }}
          >
            {categoryLabel}
          </span>

          {poi.rating !== null && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-700">
              <Star size={12} className="text-accent-500 fill-accent-500" aria-hidden="true" />
              {poi.rating.toFixed(1)}
            </span>
          )}
        </div>

        <div>
          <h3 className="font-sans font-semibold text-sm text-stone-900 leading-snug line-clamp-2">
            {poi.name}
          </h3>
          {poi.city && (
            <p className="inline-flex items-center gap-1 text-xs text-stone-500 mt-0.5">
              <MapPin size={12} strokeWidth={1.75} aria-hidden="true" />
              <span>{poi.city}</span>
            </p>
          )}
        </div>

        {poi.category === 'destination' && (
          <p className="text-xs text-stone-500 pt-1 border-t border-stone-200">
            Tiket:{' '}
            <span className="font-semibold text-primary-700">
              {poi.entrance_fee && poi.entrance_fee > 0
                ? `Rp ${poi.entrance_fee.toLocaleString('id-ID')}`
                : 'Gratis'}
            </span>
          </p>
        )}

        {onSelectDetail && (
          <button
            type="button"
            onClick={() => onSelectDetail(poi)}
            className="w-full h-8 rounded-lg bg-primary-50 hover:bg-primary-100 text-primary-800 border border-primary-200 text-xs font-semibold transition-colors cursor-pointer"
          >
            Lihat Detail
          </button>
        )}
      </div>
    </div>
  )
}
