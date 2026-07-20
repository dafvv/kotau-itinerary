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
  /** Currently selected POI to focus on */
  selectedPOI?: POIMarker | null
  /** Initial map center — defaults to central Indonesia */
  center?: LatLng
  /** Initial zoom level */
  zoom?: number
  /** Height of the map container */
  height?: string
  onPOIClick?: (poi: POIMarker) => void
  /** Expose the Leaflet map instance to parent */
  mapRef?: RefObject<Map | null>
  routePoints?: LatLng[]
  className?: string
}

const DEFAULT_CENTER: LatLng = { lat: -7.7956, lng: 110.3695 }
const DEFAULT_ZOOM = 13

export function LeafletMap({
  pois,
  selectedPOI,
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
      <MapFlyToSelected selectedPOI={selectedPOI} />

      {}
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

      {}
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

function MapFlyToSelected({ selectedPOI }: { selectedPOI?: POIMarker | null }) {
  const map = useMap()

  useEffect(() => {
    if (selectedPOI) {
      const latLng = parsePostGISPoint(selectedPOI.location)
      map.flyTo([latLng.lat, latLng.lng], 16, { duration: 1.2 })
    }
  }, [selectedPOI, map])

  return null
}
