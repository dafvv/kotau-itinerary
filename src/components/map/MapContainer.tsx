import { lazy, Suspense, useRef } from 'react'
import type { POIMarker } from '@/types/poi'
import type { LatLng } from '@/types/geo'
import { MapSkeleton } from '@/components/ui/Skeleton'
import type { Map } from 'leaflet'

/**
 * Lazy-loaded Leaflet map wrapper.
 *
 * bundle-dynamic-imports rule (react-best-practices skill):
 * Leaflet + react-leaflet = ~170kb. Lazy import keeps this out of
 * the initial JS chunk, significantly improving LCP on non-map pages.
 *
 * The Suspense boundary shows MapSkeleton while Leaflet loads.
 */
const LeafletMap = lazy(() =>
  import('./LeafletMap').then((m) => ({ default: m.LeafletMap }))
)

interface MapContainerProps {
  pois: POIMarker[]
  center?: LatLng
  zoom?: number
  height?: string
  onPOIClick?: (poi: POIMarker) => void
  className?: string
}

export function KotaUMap({
  pois,
  center,
  zoom,
  height = '500px',
  onPOIClick,
  className = '',
}: MapContainerProps) {
  const mapRef = useRef<Map | null>(null)

  return (
    /* Double-Bezel wrapper for the map */
    <div className={`bezel-shell ${className}`}>
      <div
        className="rounded-[--radius-inner] overflow-hidden"
        style={{ height }}
      >
        <Suspense fallback={<MapSkeleton />}>
          <LeafletMap
            pois={pois}
            center={center}
            zoom={zoom}
            height={height}
            onPOIClick={onPOIClick}
            mapRef={mapRef}
          />
        </Suspense>
      </div>
    </div>
  )
}
