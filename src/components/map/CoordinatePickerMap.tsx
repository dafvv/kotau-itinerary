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
    <svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 4px 10px rgba(23, 34, 56, 0.24)); overflow: visible;">
      <path d="M16 2C8.544 2 2.5 8.044 2.5 15.5c0 9.8 13.5 22 13.5 22s13.5-12.2 13.5-22C29.5 8.044 23.456 2 16 2z" fill="${color}" stroke="#FFFFFF" stroke-width="2.4"/>
      <circle cx="16" cy="15.5" r="5.2" fill="#FFFFFF" opacity="0.96"/>
    </svg>
  `
  return divIcon({
    html: svg,
    className: 'kotau-coordinate-pin',
    iconSize: [32, 40],
    iconAnchor: [16, 38],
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
  markerColor = '#2B6CC4',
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
        className="relative w-full rounded-2xl overflow-hidden border border-ink-200/80 bg-surface-subtle shadow-xs"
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

        <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-[400] px-3 py-1 rounded-full bg-surface-card/95 backdrop-blur-md border border-ink-200/80 shadow-xs text-[11px] font-mono tabular-nums text-ink-700">
          {safeCenter.lat.toFixed(5)}, {safeCenter.lng.toFixed(5)}
        </div>
      </div>
      <p className="text-[11px] text-ink-500">{helperText}</p>
    </div>
  )
}
