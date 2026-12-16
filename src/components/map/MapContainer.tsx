import { lazy, Suspense, useRef } from 'react'
import type { POIMarker } from '@/types/poi'
import type { LatLng } from '@/types/geo'
import { MapSkeleton } from '@/components/ui/Skeleton'
import type { Map } from 'leaflet'

/**
 * Lazy-loaded Leaflet map wrapper.
 * Keeps Leaflet + react-leaflet out of the initial JS chunk on non-map pages.
 */
const LeafletMap = lazy(() =>
  import('./LeafletMap').then((m) => ({ default: m.LeafletMap }))
)

interface MapContainerProps {
  pois: POIMarker[]
  selectedPOI?: POIMarker | null
  center?: LatLng
  zoom?: number
  height?: string
  onPOIClick?: (poi: POIMarker) => void
  routePoints?: LatLng[]
  numberedMarkers?: boolean
  className?: string
}

export function KotaUMap({
  pois,
  selectedPOI,
  center,
  zoom,
  height = '500px',
  onPOIClick,
  routePoints,
  numberedMarkers = false,
  className = '',
}: MapContainerProps) {
  const mapRef = useRef<Map | null>(null)

  return (
    <div
      className={`overflow-hidden bg-surface-subtle ${height === '100%' ? 'w-full h-full' : 'w-full rounded-3xl border border-ink-200/80 shadow-sm'} ${className}`}
      style={height !== '100%' ? { height } : undefined}
    >
      <Suspense fallback={<MapSkeleton />}>
        <LeafletMap
          pois={pois}
          selectedPOI={selectedPOI}
          center={center}
          zoom={zoom}
          height={height}
          onPOIClick={onPOIClick}
          routePoints={routePoints}
          numberedMarkers={numberedMarkers}
          mapRef={mapRef}
        />
      </Suspense>
    </div>
  )
}
