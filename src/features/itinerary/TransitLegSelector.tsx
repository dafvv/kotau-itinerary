import { useState } from 'react'
import { Bike, Bus, Car, ChevronDown, Footprints, Train, X } from 'lucide-react'
import type { ItineraryItem, MobilityMode } from '@/types/itinerary'
import type { TransportRoute } from '@/types/listing'
import { Badge } from '@/components/ui'

type TransitValue = NonNullable<ItineraryItem['transit_to_next']>

interface TransitLegSelectorProps {
  transit: ItineraryItem['transit_to_next']
  transportRoutes: TransportRoute[]
  isReadOnly?: boolean
  onChange: (next: TransitValue) => void
}

const TRANSIT_META: Record<MobilityMode, { label: string; icon: typeof Car }> = {
  car: { label: 'Mobil', icon: Car },
  rental: { label: 'Rental', icon: Car },
  motorcycle: { label: 'Motor', icon: Bike },
  bicycle: { label: 'Sepeda', icon: Bike },
  ojek: { label: 'Ojek', icon: Bike },
  taxi: { label: 'Taksi', icon: Car },
  walking: { label: 'Jalan kaki', icon: Footprints },
  angkot: { label: 'Angkot', icon: Bus },
  bus: { label: 'Bus', icon: Bus },
  train: { label: 'Kereta', icon: Train },
  ferry: { label: 'Feri', icon: Bus },
}

const MODE_OPTIONS: MobilityMode[] = [
  'car',
  'walking',
  'bus',
  'angkot',
  'train',
  'ferry',
  'motorcycle',
  'rental',
  'taxi',
  'ojek',
  'bicycle',
]

function mapRouteTypeToMobility(type: TransportRoute['transport_type']): MobilityMode {
  if (type === 'angkot' || type === 'bus' || type === 'train' || type === 'ferry') {
    return type
  }
  return 'bus'
}

export function TransitLegSelector({
  transit,
  transportRoutes,
  isReadOnly = false,
  onChange,
}: TransitLegSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)

  const currentMode: MobilityMode = transit?.mode ?? 'car'
  const currentDuration = transit?.duration_minutes ?? 15
  const currentRouteId = transit?.transport_route_id ?? null
  const currentNotes = transit?.notes ?? ''

  const activeRoute = currentRouteId
    ? transportRoutes.find((r) => r.id === currentRouteId) ?? null
    : null

  const meta = TRANSIT_META[currentMode] ?? TRANSIT_META.car
  const Icon = meta.icon

  const emitChange = (partial: Partial<TransitValue>) => {
    onChange({
      mode: partial.mode ?? currentMode,
      duration_minutes:
        partial.duration_minutes !== undefined ? partial.duration_minutes : currentDuration,
      listing_id: partial.listing_id !== undefined ? partial.listing_id : transit?.listing_id ?? null,
      transport_route_id:
        partial.transport_route_id !== undefined ? partial.transport_route_id : currentRouteId,
      notes: partial.notes !== undefined ? partial.notes : transit?.notes ?? null,
    })
  }

  return (
    <div className="my-2 pl-5 sm:pl-6 space-y-2">
      <div className="flex items-center gap-2">
        <div className="h-4 w-px bg-ink-200 ml-2.5" aria-hidden="true" />
        <button
          type="button"
          disabled={isReadOnly}
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className={`h-8 px-3 rounded-[12px] text-xs font-display font-bold inline-flex items-center gap-1.5 transition-colors ${
            activeRoute
              ? 'bg-pastel-sky text-pastel-sky-ink hover:bg-primary-100'
              : 'bg-field text-ink-700 hover:bg-surface-hover hover:text-ink-900'
          } ${isReadOnly ? 'cursor-default' : 'cursor-pointer'}`}
          title={
            isReadOnly
              ? activeRoute?.route_name ?? meta.label
              : 'Klik untuk pilih moda atau rute transportasi resmi'
          }
        >
          <Icon size={13} strokeWidth={1.85} className="text-primary-600 shrink-0" aria-hidden="true" />
          <span className="truncate max-w-[160px] sm:max-w-[200px]">
            {activeRoute ? activeRoute.route_name : meta.label}
          </span>
          {activeRoute?.fare_from ? (
            <>
              <span className="text-ink-400" aria-hidden="true">•</span>
              <span className="text-primary-700 font-semibold tabular-nums">
                Rp {activeRoute.fare_from.toLocaleString('id-ID')}
              </span>
            </>
          ) : null}
          <span className="text-ink-400" aria-hidden="true">•</span>
          <span className="tabular-nums">{currentDuration} mnt</span>
          {!isReadOnly && (
            <ChevronDown
              size={12}
              aria-hidden="true"
              className={`text-ink-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            />
          )}
        </button>
      </div>

      {isOpen && !isReadOnly && (
        <div className="ml-2.5 p-4 rounded-[20px] bg-paper crest-hairline shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-display text-sm font-extrabold text-ink-900">
              Moda & Durasi Perjalanan
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-7 h-7 rounded-[10px] flex items-center justify-center text-ink-400 hover:text-ink-900 hover:bg-field transition-colors cursor-pointer"
              aria-label="Tutup panel transit"
            >
              <X size={14} />
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {MODE_OPTIONS.map((mode) => {
              const opt = TRANSIT_META[mode]
              const OptIcon = opt.icon
              const selected = currentMode === mode && !currentRouteId
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => emitChange({ mode, transport_route_id: null })}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[12px] text-xs font-display font-bold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-ink-900 text-cream shadow-xs'
                      : 'bg-field text-ink-700 hover:bg-surface-hover'
                  }`}
                >
                  <OptIcon size={12} strokeWidth={1.85} aria-hidden="true" />
                  <span>{opt.label}</span>
                </button>
              )
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-display font-bold text-ink-600 block mb-1">
                Estimasi waktu (menit)
              </label>
              <input
                type="number"
                min={5}
                step={5}
                value={currentDuration}
                onChange={(e) =>
                  emitChange({
                    duration_minutes: Math.max(5, Number(e.target.value) || 15),
                  })
                }
                className="w-full h-9.5 rounded-[12px] bg-field crest-hairline px-3 text-xs text-ink-900 tabular-nums focus:bg-paper focus:outline-none focus:ring-2 focus:ring-primary-600"
              />
            </div>

            <div>
              <label className="text-xs font-display font-bold text-ink-600 block mb-1">
                Catatan transit (opsional)
              </label>
              <input
                type="text"
                value={currentNotes}
                onChange={(e) => emitChange({ notes: e.target.value || null })}
                placeholder="cth: Turun di Halte Malioboro 1"
                className="w-full h-9.5 rounded-[12px] bg-field crest-hairline px-3 text-xs text-ink-900 placeholder:text-ink-400 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-primary-600"
              />
            </div>
          </div>

          {transportRoutes.length > 0 && (
            <div className="space-y-2 pt-3 border-t border-divider">
              <div className="flex items-center justify-between">
                <span className="text-xs font-display font-bold text-ink-700">
                  Rute Transportasi Resmi (Pemda)
                </span>
                {currentRouteId && (
                  <button
                    type="button"
                    onClick={() => emitChange({ transport_route_id: null })}
                    className="text-xs font-bold text-error hover:underline cursor-pointer"
                  >
                    Lepas Rute Resmi
                  </button>
                )}
              </div>

              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-0.5">
                {transportRoutes.map((route) => {
                  const selected = currentRouteId === route.id
                  return (
                    <button
                      key={route.id}
                      type="button"
                      onClick={() =>
                        emitChange({
                          mode: mapRouteTypeToMobility(route.transport_type),
                          transport_route_id: route.id,
                        })
                      }
                      className={`w-full text-left p-3 rounded-[14px] transition-colors cursor-pointer space-y-1 ${
                        selected
                          ? 'bg-pastel-sky text-pastel-sky-ink'
                          : 'bg-field hover:bg-surface-hover'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-ink-900 truncate">
                          {route.route_name}
                        </span>
                        <Badge variant="sky" className="text-xs px-2 py-0">
                          Resmi
                        </Badge>
                      </div>
                      <p className="text-xs text-ink-500 truncate tabular-nums">
                        {route.city} •{' '}
                        {route.fare_from !== null
                          ? `Rp ${route.fare_from.toLocaleString('id-ID')}`
                          : 'Tarif standar'}{' '}
                        • Tiap {route.frequency_minutes ?? 15} mnt
                      </p>
                      {route.stops.length > 0 && (
                        <p className="text-xs text-ink-500 truncate">
                          {route.stops.map((s) => s.name).join(' → ')}
                        </p>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
