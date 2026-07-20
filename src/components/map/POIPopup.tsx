import type { POIMarker } from '@/types/poi'
import { POI_CATEGORY_COLORS, POI_CATEGORY_LABELS } from '@/types/poi'
import { handleImageError } from '@/lib/imageFallback'

interface POIPopupProps {
  poi: POIMarker
}

/**
 * POI Popup content for Leaflet map markers.
 * Rendered inside a Leaflet Popup — no React portal needed.
 *
 * Security: All dynamic text rendered via JSX (textContent, not innerHTML).
 * No dangerouslySetInnerHTML — all text is safely escaped by React.
 */
export function POIPopup({ poi }: POIPopupProps) {
  const categoryColor = POI_CATEGORY_COLORS[poi.category]
  const categoryLabel = POI_CATEGORY_LABELS[poi.category]

  return (
    <div className="p-1 min-w-[200px] max-w-[260px]">
      {}
      {poi.cover_image_url && (
        <div className="mb-3 -mx-1 -mt-1 overflow-hidden rounded-t-xl">
          <img
            src={poi.cover_image_url}
            alt={`Foto ${poi.name}`}
            referrerPolicy="no-referrer"
            onError={handleImageError}
            className="w-full h-28 object-cover"
            loading="lazy"
          />
        </div>
      )}

      {}
      <span
        className="inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white mb-2"
        style={{ backgroundColor: categoryColor }}
      >
        {categoryLabel}
      </span>

      {}
      <h3 className="font-display font-bold text-sm text-text-primary leading-tight mb-1">
        {poi.name}
      </h3>
      {/* Rating */}
      {poi.rating !== null && (
        <div className="flex items-center gap-1 text-xs text-text-secondary mb-1">
          <svg
            className="h-3.5 w-3.5 text-amber-400"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          <span>{poi.rating.toFixed(1)}</span>
        </div>
      )}

      {/* Entrance Fee for Destination */}
      {poi.category === 'destination' && (
        <div className="text-[11px] font-medium text-text-secondary mt-1 border-t border-border/50 pt-1">
          Tiket: <span className="font-bold text-brand-blue">{poi.entrance_fee && poi.entrance_fee > 0 ? `Rp ${poi.entrance_fee.toLocaleString('id-ID')}` : 'Gratis'}</span>
        </div>
      )}
    </div>
  )
}
