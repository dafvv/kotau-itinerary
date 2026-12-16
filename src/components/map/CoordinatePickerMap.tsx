import { useEffect, useMemo } from 'react'
import L, { divIcon } from 'leaflet'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import type { LatLng } from '@/types/geo'

L.Icon.Default.imagePath = '/assets/leaflet/images/'

interface CoordinatePickerMapProps {
  value: LatLng
  onChange: (next: LatLng) => void
  height?: string
  zoom?: number
  markerColor?: string
  helperText?: string
}

function createPinIcon(color: string) {
  const svg = `
    <svg width="30" height="38" viewBox="0 0 30 38" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 2px 6px rgba(28, 27, 24, 0.25)); overflow: visible;">
      <path d="M15 1.5C7.544 1.5 1.5 7.544 1.5 15c0 9.6 13.5 21 13.5 21s13.5-11.4 13.5-21C28.5 7.544 22.456 1.5 15 1.5z" fill="${color}" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="15" cy="14.5" r="5" fill="#FFFFFF" opacity="0.95"/>
    </svg>
  `
  return divIcon({
    html: svg,
    className: 'kotau-coordinate-pin',
    iconSize: [30, 38],
    iconAnchor: [15, 36],
  })
}

function MapResizeObserver() {
  const map = useMap()

  useEffect(() => {
    const container = map.getContainer()
    const timer = window.setTimeout(() => {
      map.invalidateSize()
    }, 150)

    const observer = new ResizeObserver(() => {
      map.invalidateSize()
    })
    observer.observe(container)

    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
    }
  }, [map])

  return null
}

function MapCenterSync({ center }: { center: LatLng }) {
  const map = useMap()

  useEffect(() => {
    if (!Number.isFinite(center.lat) || !Number.isFinite(center.lng)) return
    const size = map.getSize()
    if (size.x <= 0 || size.y <= 0) return

    const current = map.getCenter()
    const dist = Math.hypot(current.lat - center.lat, current.lng - center.lng)
    if (dist > 0.0002) {
      map.setView([center.lat, center.lng], map.getZoom(), { animate: false })
    }
  }, [map, center.lat, center.lng])

  return null
}

function MapClickListener({ onSelect }: { onSelect: (next: LatLng) => void }) {
  useMapEvents({
    click(e) {
      onSelect({
        lat: Number(e.latlng.lat.toFixed(6)),
        lng: Number(e.latlng.lng.toFixed(6)),
      })
    },
  })
  return null
}

export function CoordinatePickerMap({
  value,
  onChange,
  height = '240px',
  zoom = 13,
  markerColor = '#0F6B5B',
  helperText = 'Klik peta atau geser pin untuk menentukan lokasi',
}: CoordinatePickerMapProps) {
  const safeCenter: LatLng =
    Number.isFinite(value.lat) && Number.isFinite(value.lng)
      ? value
      : { lat: -7.7956, lng: 110.3695 }

  const icon = useMemo(() => createPinIcon(markerColor), [markerColor])

  return (
    <div className="space-y-1.5">
      <div
        className="relative w-full rounded-xl overflow-hidden border border-stone-300 bg-stone-100"
        style={{ height }}
      >
        <MapContainer
          center={[safeCenter.lat, safeCenter.lng]}
          zoom={zoom}
          style={{ height: '100%', width: '100%' }}
        >
          <MapResizeObserver />
          <MapCenterSync center={safeCenter} />
          <MapClickListener onSelect={onChange} />
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            subdomains="abc"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer" target="_blank">OpenStreetMap</a>'
            maxZoom={19}
          />
          <Marker
            position={[safeCenter.lat, safeCenter.lng]}
            icon={icon}
            draggable
            eventHandlers={{
              dragend(e) {
                const latlng = (e.target as L.Marker).getLatLng()
                onChange({
                  lat: Number(latlng.lat.toFixed(6)),
                  lng: Number(latlng.lng.toFixed(6)),
                })
              },
            }}
          />
        </MapContainer>

        <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-[400] px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm border border-stone-200 shadow-xs text-[11px] font-mono text-stone-700">
          {safeCenter.lat.toFixed(5)}, {safeCenter.lng.toFixed(5)}
        </div>
      </div>
      <p className="text-[11px] text-stone-500">{helperText}</p>
    </div>
  )
}
