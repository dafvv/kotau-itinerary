import type { POIMarker } from '@/types/poi'
import type { LatLng } from '@/types/geo'
import { parsePostGISPoint } from '@/types/geo'
import { POI_CATEGORY_COLORS } from '@/types/poi'
import { MapContainer, TileLayer, Marker, Popup, useMap, ZoomControl, Polyline } from 'react-leaflet'
import { divIcon, type Map } from 'leaflet'
import L from 'leaflet'
import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { POIPopup } from './POIPopup'

// Override Leaflet's default image path to prevent remote network requests
L.Icon.Default.imagePath = '/assets/leaflet/images/'

interface LeafletMapProps {
  /** Array of POI markers to render on the map */
  pois: POIMarker[]
  /** Initial map center — defaults to central Indonesia */
  center?: LatLng
  /** Initial zoom level */
  zoom?: number
  /** Height of the map container */
  height?: string
  /** Callback when a POI marker is clicked */
  onPOIClick?: (poi: POIMarker) => void
  /** Expose the Leaflet map instance to parent */
  mapRef?: RefObject<Map | null>
  routePoints?: LatLng[]
  className?: string
}

/** Default center: Yogyakarta (central demo city from PRD) */
const DEFAULT_CENTER: LatLng = { lat: -7.7956, lng: 110.3695 }
const DEFAULT_ZOOM = 13

/**
 * KotaU Leaflet Map component.
 *
 * This file is ONLY imported via React.lazy() + Suspense to keep
 * the Leaflet bundle (~170kb) out of the initial JS payload.
 * See MapContainer wrapper for the lazy import setup.
 *
 * Features:
 * - Custom SVG div-markers per POI category (color-coded)
 * - POI popup with name, category badge, and quick actions
 * - OpenStreetMap tile layer
 * - Map instance ref exposure for parent control (e.g. flyTo)
 */
export function LeafletMap({
  pois,
  center = DEFAULT_CENTER,
  zoom = DEFAULT_ZOOM,
  height = '100%',
  onPOIClick,
  mapRef,
  routePoints,
  className = '',
}: LeafletMapProps) {
  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={zoom}
      style={{ height, width: '100%' }}
      className={`rounded-[--radius-inner] ${className}`}
      zoomControl={false}
    >
      <ZoomControl position="bottomright" />
      {/* MapRef injector — exposes Leaflet Map instance to parent */}
      {mapRef && <MapRefSetter mapRef={mapRef} />}

      {/* Polyline for Routing */}
      {routePoints && routePoints.length > 1 && (
        <Polyline
          positions={routePoints.map(p => [p.lat, p.lng])}
          pathOptions={{ color: '#0055C0', weight: 4, opacity: 0.7, dashArray: '8, 8' }}
        />
      )}

      {/* OpenStreetMap tiles */}
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer" target="_blank">OpenStreetMap</a> contributors'
        maxZoom={19}
      />

      {/* POI Markers */}
      {pois.map((poi) => {
        const latLng = parsePostGISPoint(poi.location)
        const color = POI_CATEGORY_COLORS[poi.category]
        const icon = createPOIIcon(color)

        return (
          <Marker
            key={poi.id}
            position={[latLng.lat, latLng.lng]}
            icon={icon}
            eventHandlers={{
              click: () => onPOIClick?.(poi),
            }}
          >
            <Popup
              closeButton={false}
              className="kotau-popup"
              maxWidth={280}
            >
              <POIPopup poi={poi} />
            </Popup>
          </Marker>
        )
      })}
    </MapContainer>
  )
}

/**
 * Creates a custom SVG div icon for a POI marker.
 * Uses the category color from POI_CATEGORY_COLORS.
 * Inline SVG — no external image requests for markers.
 */
function createPOIIcon(color: string) {
  const svg = `
    <svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg">
      <filter id="shadow" x="-20%" y="-10%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="${color}" flood-opacity="0.35"/>
      </filter>
      <path
        d="M16 0C7.164 0 0 7.164 0 16c0 11 16 24 16 24s16-13 16-24C32 7.164 24.836 0 16 0z"
        fill="${color}"
        filter="url(#shadow)"
      />
      <circle cx="16" cy="15" r="6" fill="white" opacity="0.9"/>
    </svg>
  `

  return divIcon({
    html: svg,
    className: '',
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -40],
  })
}

/** Internal component to forward the Leaflet Map instance via ref */
function MapRefSetter({ mapRef }: { mapRef: RefObject<Map | null> }) {
  const map = useMap()
  const initialized = useRef(false)

  useEffect(() => {
    if (!initialized.current) {
      mapRef.current = map as unknown as Map
      initialized.current = true
    }
  }, [map, mapRef])

  return null
}
