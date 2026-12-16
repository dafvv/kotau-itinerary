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
 * Rendered inside a Leaflet Popup with Crest soft pastel styling.
 */
export function POIPopup({ poi, onSelectDetail }: POIPopupProps) {
  const categoryColor = POI_CATEGORY_COLORS[poi.category] ?? '#2B6CC4'
  const categoryLabel = POI_CATEGORY_LABELS[poi.category]

  return (
    <div className="w-[256px] bg-surface-card text-ink-900">
      {poi.cover_image_url && (
        <div className="p-2 pb-0">
          <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-surface-subtle">
            <img
              src={poi.cover_image_url}
              alt={`Foto ${poi.name}`}
              referrerPolicy="no-referrer"
              onError={handleImageError}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
        </div>
      )}

      <div className="p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-ui-round font-semibold text-white shadow-xs"
            style={{ backgroundColor: categoryColor }}
          >
            {categoryLabel}
          </span>

          {poi.rating !== null && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-ink-800">
              <Star size={12} className="text-amber-500 fill-amber-400" aria-hidden="true" />
              {poi.rating.toFixed(1)}
            </span>
          )}
        </div>

        <div>
          <h3 className="font-display font-bold text-sm text-ink-900 leading-snug line-clamp-2">
            {poi.name}
          </h3>
          {poi.city && (
            <p className="inline-flex items-center gap-1 text-xs text-ink-500 mt-0.5">
              <MapPin size={12} strokeWidth={1.85} className="text-primary-600 shrink-0" aria-hidden="true" />
              <span className="truncate">{poi.city}</span>
            </p>
          )}
        </div>

        {poi.category === 'destination' && (
          <p className="text-xs text-ink-500 pt-2 border-t border-ink-200/70 flex items-center justify-between">
            <span>Tiket masuk</span>
            <span className="font-semibold tabular-nums text-primary-700">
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
            className="w-full h-8.5 rounded-full bg-pastel-sky hover:bg-primary-100 text-pastel-sky-ink border border-pastel-sky-border text-xs font-ui-round font-semibold transition-colors cursor-pointer"
          >
            Lihat Detail
          </button>
        )}
      </div>
    </div>
  )
}
