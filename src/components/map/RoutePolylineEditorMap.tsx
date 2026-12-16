import { useEffect } from 'react'
import L, { divIcon } from 'leaflet'
import { MapContainer, Marker, Polyline, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { ArrowDown, ArrowUp, MapPin, RotateCcw, Trash2 } from 'lucide-react'
import { parsePostGISPoint, toPostGISPoint, type LatLng } from '@/types/geo'
import type { TransportStop } from '@/types/listing'
import { Button } from '@/components/ui'

L.Icon.Default.imagePath = '/assets/leaflet/images/'

interface RoutePolylineEditorMapProps {
  stops: TransportStop[]
  onChange: (stops: TransportStop[]) => void
  initialCenter?: LatLng
  height?: string
}

const DEFAULT_CENTER: LatLng = { lat: -7.7956, lng: 110.3695 }

function createStopIcon(sequence: number) {
  const svg = `
    <svg width="30" height="30" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 3px 8px rgba(23, 34, 56, 0.24));">
      <circle cx="15" cy="15" r="12.5" fill="#2B6CC4" stroke="#FFFFFF" stroke-width="2.5"/>
      <text x="15" y="19" text-anchor="middle" fill="#FFFFFF" font-family="Allo, system-ui, sans-serif" font-size="11.5" font-weight="700">${sequence}</text>
    </svg>
  `
  return divIcon({
    html: svg,
    className: 'kotau-route-stop-pin',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  })
}

function normalizeSequence(items: TransportStop[]): TransportStop[] {
  return items.map((stop, idx) => ({
    ...stop,
    sequence: idx + 1,
  }))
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

function MapClickAddStop({ onAdd }: { onAdd: (latLng: LatLng) => void }) {
  useMapEvents({
    click(e) {
      onAdd({
        lat: Number(e.latlng.lat.toFixed(6)),
        lng: Number(e.latlng.lng.toFixed(6)),
      })
    },
  })
  return null
}

export function RoutePolylineEditorMap({
  stops,
  onChange,
  initialCenter,
  height = '300px',
}: RoutePolylineEditorMapProps) {
  const firstStopCoord = stops.length > 0 ? parsePostGISPoint(stops[0].location) : null
  const center =
    firstStopCoord ??
    (initialCenter && Number.isFinite(initialCenter.lat) && Number.isFinite(initialCenter.lng)
      ? initialCenter
      : DEFAULT_CENTER)

  const polylinePositions: [number, number][] = stops.map((stop) => {
    const pt = parsePostGISPoint(stop.location)
    return [pt.lat, pt.lng]
  })

  const handleAddStop = (latLng: LatLng) => {
    const nextIdx = stops.length + 1
    const nextStop: TransportStop = {
      name: `Halte ${nextIdx}`,
      location: toPostGISPoint(latLng),
      sequence: nextIdx,
    }
    onChange(normalizeSequence([...stops, nextStop]))
  }

  const handleMoveStopCoord = (index: number, latLng: LatLng) => {
    const next = stops.map((stop, idx) =>
      idx === index ? { ...stop, location: toPostGISPoint(latLng) } : stop
    )
    onChange(normalizeSequence(next))
  }

  const handleRenameStop = (index: number, name: string) => {
    const next = stops.map((stop, idx) => (idx === index ? { ...stop, name } : stop))
    onChange(next)
  }

  const handleReorder = (index: number, direction: 'up' | 'down') => {
    const target = direction === 'up' ? index - 1 : index + 1
    if (target < 0 || target >= stops.length) return
    const next = [...stops]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    onChange(normalizeSequence(next))
  }

  const handleRemove = (index: number) => {
    const next = stops.filter((_, idx) => idx !== index)
    onChange(normalizeSequence(next))
  }

  return (
    <div className="space-y-3">
      <div
        className="relative w-full rounded-2xl overflow-hidden border border-ink-200/80 bg-surface-subtle shadow-xs"
        style={{ height }}
      >
        <MapContainer
          center={[center.lat, center.lng]}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
        >
          <MapResizeObserver />
          <MapClickAddStop onAdd={handleAddStop} />
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            subdomains="abc"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer" target="_blank">OpenStreetMap</a>'
            maxZoom={19}
          />

          {polylinePositions.length >= 2 && (
            <Polyline
              positions={polylinePositions}
              pathOptions={{
                color: '#2B6CC4',
                weight: 4,
                opacity: 0.85,
                lineJoin: 'round',
                lineCap: 'round',
              }}
            />
          )}

          {stops.map((stop, idx) => {
            const pt = parsePostGISPoint(stop.location)
            return (
              <Marker
                key={`${idx}-${stop.sequence}`}
                position={[pt.lat, pt.lng]}
                icon={createStopIcon(idx + 1)}
                draggable
                eventHandlers={{
                  dragend(e) {
                    const latlng = (e.target as L.Marker).getLatLng()
                    handleMoveStopCoord(idx, {
                      lat: Number(latlng.lat.toFixed(6)),
                      lng: Number(latlng.lng.toFixed(6)),
                    })
                  },
                }}
              />
            )
          })}
        </MapContainer>

        <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-[400] px-3 py-1 rounded-full bg-surface-card/95 backdrop-blur-md border border-ink-200/80 shadow-xs text-[11px] font-ui-round font-medium text-ink-700">
          Klik peta untuk menambah halte • Geser pin untuk ubah posisi
        </div>
      </div>

      {/* Stops list */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-ui-round font-semibold text-ink-700">
            Daftar Halte ({stops.length} titik)
          </span>
          {stops.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              pill
              leftIcon={<RotateCcw size={13} strokeWidth={1.75} />}
              onClick={() => onChange([])}
            >
              Reset Titik
            </Button>
          )}
        </div>

        {stops.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink-300 bg-surface-subtle p-4 text-center text-xs text-ink-500 flex items-center justify-center gap-2">
            <MapPin size={14} strokeWidth={1.75} className="text-primary-600 shrink-0" />
            <span>Belum ada halte. Klik peta di atas minimal 2 titik untuk membentuk jalur.</span>
          </div>
        ) : (
          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
            {stops.map((stop, idx) => {
              const pt = parsePostGISPoint(stop.location)
              return (
                <div
                  key={`${idx}-${stop.sequence}`}
                  className="flex items-center gap-2 p-2.5 rounded-2xl bg-surface-subtle/80 border border-ink-200/80"
                >
                  <span className="w-6 h-6 rounded-full bg-primary-600 text-white text-xs font-ui-round font-semibold flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={stop.name}
                    onChange={(e) => handleRenameStop(idx, e.target.value)}
                    placeholder={`Nama Halte ${idx + 1}`}
                    className="flex-1 h-8 rounded-xl bg-surface-card border border-ink-200 px-2.5 text-xs text-ink-900 placeholder:text-ink-400 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15"
                  />
                  <span className="hidden sm:inline text-[11px] font-mono tabular-nums text-ink-500 shrink-0">
                    {pt.lat.toFixed(4)}, {pt.lng.toFixed(4)}
                  </span>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleReorder(idx, 'up')}
                      className="p-1 rounded-full text-ink-500 hover:text-ink-900 hover:bg-surface-hover disabled:opacity-30 cursor-pointer transition-colors"
                      aria-label="Geser ke atas"
                    >
                      <ArrowUp size={13} strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === stops.length - 1}
                      onClick={() => handleReorder(idx, 'down')}
                      className="p-1 rounded-full text-ink-500 hover:text-ink-900 hover:bg-surface-hover disabled:opacity-30 cursor-pointer transition-colors"
                      aria-label="Geser ke bawah"
                    >
                      <ArrowDown size={13} strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(idx)}
                      className="p-1 rounded-full text-ink-400 hover:text-error hover:bg-pastel-blush cursor-pointer transition-colors"
                      aria-label="Hapus halte"
                    >
                      <Trash2 size={13} strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
