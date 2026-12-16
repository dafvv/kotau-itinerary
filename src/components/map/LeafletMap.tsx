import type { POIMarker } from '@/types/poi'
import type { LatLng } from '@/types/geo'
import { parsePostGISPoint } from '@/types/geo'
import { POI_CATEGORY_COLORS } from '@/types/poi'
import { MapContainer, TileLayer, Marker, Popup, useMap, ZoomControl, Polyline } from 'react-leaflet'
import { divIcon, type Map } from 'leaflet'
import L from 'leaflet'
import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { Layers } from 'lucide-react'
import { POIPopup } from './POIPopup'

// Override Leaflet's default image path to prevent remote network requests
L.Icon.Default.imagePath = '/assets/leaflet/images/'

type BasemapStyle = 'osm' | 'topo'

const TILE_CONFIG: Record<BasemapStyle, { url: string; attribution: string; label: string }> = {
  osm: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer" target="_blank">OpenStreetMap</a> contributors',
    label: 'Standar',
  },
  topo: {
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer" target="_blank">OpenStreetMap</a> &copy; <a href="https://opentopomap.org" rel="noopener noreferrer" target="_blank">OpenTopoMap</a>',
    label: 'Topografi',
  },
}

interface LeafletMapProps {
  /** Array of POI markers to render on the map */
  pois: POIMarker[]
  /** Currently selected POI to focus on */
  selectedPOI?: POIMarker | null
  /** Initial map center — defaults to Yogyakarta */
  center?: LatLng
  /** Initial zoom level */
  zoom?: number
  /** Height of the map container */
  height?: string
  onPOIClick?: (poi: POIMarker) => void
  /** Expose the Leaflet map instance to parent */
  mapRef?: RefObject<Map | null>
  routePoints?: LatLng[]
  numberedMarkers?: boolean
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
  numberedMarkers = false,
  className = '',
}: LeafletMapProps) {
  const [basemap, setBasemap] = useState<BasemapStyle>('osm')

  return (
    <div className={`relative w-full h-full ${className}`} style={height !== '100%' ? { height } : undefined}>
      {/* Basemap style toggle */}
      <div className="absolute top-3 right-3 z-[400]">
        <button
          type="button"
          onClick={() => setBasemap((prev) => (prev === 'osm' ? 'topo' : 'osm'))}
          className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-full bg-surface-card border-2 border-ink-200 hover:border-ink-300 shadow-sm text-xs font-ui-round font-semibold text-ink-800 hover:bg-surface-subtle transition-colors cursor-pointer"
          title="Ganti gaya peta"
        >
          <Layers size={14} strokeWidth={1.9} className="text-primary-600" />
          <span>{TILE_CONFIG[basemap].label}</span>
        </button>
      </div>

      <MapContainer
        center={[center.lat, center.lng]}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
      >
        <ZoomControl position="bottomright" />
        <MapResizeObserver />
        {mapRef && <MapRefSetter mapRef={mapRef} />}
        <MapFlyToSelected selectedPOI={selectedPOI} />

        {routePoints && routePoints.length > 1 && (
          <Polyline
            positions={routePoints.map((p) => [p.lat, p.lng])}
            pathOptions={{
              color: '#2B6CC4',
              weight: 3.5,
              opacity: 0.85,
              dashArray: '8 6',
              lineJoin: 'round',
              lineCap: 'round',
            }}
          />
        )}

        <TileLayer
          url={TILE_CONFIG[basemap].url}
          subdomains="abc"
          attribution={TILE_CONFIG[basemap].attribution}
          maxZoom={basemap === 'topo' ? 17 : 19}
        />

        {pois.map((poi, idx) => {
          const latLng = parsePostGISPoint(poi.location)
          const color = POI_CATEGORY_COLORS[poi.category] ?? '#2B6CC4'
          const isSelected = selectedPOI?.id === poi.id
          const icon = createPOIIcon(
            color,
            isSelected,
            numberedMarkers ? idx + 1 : undefined
          )

          return (
            <Marker
              key={poi.id}
              position={[latLng.lat, latLng.lng]}
              icon={icon}
              zIndexOffset={isSelected ? 500 : 0}
              eventHandlers={{
                click: () => onPOIClick?.(poi),
              }}
            >
              <Popup closeButton={false} className="kotau-popup" maxWidth={264}>
                <POIPopup poi={poi} onSelectDetail={onPOIClick} />
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
    </div>
  )
}

function createPOIIcon(color: string, isSelected: boolean, stopNumber?: number) {
  const scale = isSelected ? 1.18 : 1
  const width = Math.round(32 * scale)
  const height = Math.round(40 * scale)

  const innerContent =
    stopNumber !== undefined
      ? `<text x="16" y="19.5" text-anchor="middle" fill="#FFFFFF" font-family="Allo, system-ui, sans-serif" font-size="11.5" font-weight="700">${stopNumber}</text>`
      : `<circle cx="16" cy="15.5" r="5.2" fill="#FFFFFF" opacity="0.96"/>`

  const selectionHalo = isSelected
    ? `<circle cx="16" cy="15.5" r="14.5" fill="${color}" opacity="0.18"/>`
    : ''

  const svg = `
    <svg width="${width}" height="${height}" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 4px 10px rgba(23, 34, 56, 0.24)); overflow: visible;">
      ${selectionHalo}
      <path
        d="M16 2C8.544 2 2.5 8.044 2.5 15.5c0 9.8 13.5 22 13.5 22s13.5-12.2 13.5-22C29.5 8.044 23.456 2 16 2z"
        fill="${color}"
        stroke="#FFFFFF"
        stroke-width="2.4"
      />
      ${innerContent}
    </svg>
  `

  return divIcon({
    html: svg,
    className: '',
    iconSize: [width, height],
    iconAnchor: [Math.round(width / 2), height - 2],
    popupAnchor: [0, -height + 6],
  })
}

/** Keeps Leaflet canvas sized cleanly when layout panes toggle on mobile or resize */
function MapResizeObserver() {
  const map = useMap()

  useEffect(() => {
    const container = map.getContainer()
    const observer = new ResizeObserver(() => {
      map.invalidateSize({ animate: false })
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [map])

  return null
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
    if (!selectedPOI) return
    const latLng = parsePostGISPoint(selectedPOI.location)
    if (!Number.isFinite(latLng.lat) || !Number.isFinite(latLng.lng)) return

    const currentZoom = map.getZoom()
    const targetZoom = Number.isFinite(currentZoom) ? Math.max(currentZoom, 15) : 15
    const size = map.getSize()

    if (size.x > 0 && size.y > 0) {
      map.flyTo([latLng.lat, latLng.lng], targetZoom, { duration: 0.9 })
    } else {
      map.setView([latLng.lat, latLng.lng], targetZoom, { animate: false })
    }
  }, [selectedPOI, map])

  return null
}
