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
    <div className="my-2 pl-6 space-y-2">
      <div className="flex items-center gap-2">
        <div className="h-4 w-px bg-stone-300 ml-2.5" />
        <button
          type="button"
          disabled={isReadOnly}
          onClick={() => setIsOpen((prev) => !prev)}
          className={`h-7 px-3 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
            activeRoute
              ? 'bg-primary-50 border-primary-200 text-primary-900 hover:bg-primary-100'
              : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-100'
          } ${isReadOnly ? 'cursor-default' : 'cursor-pointer'}`}
          title={
            isReadOnly
              ? activeRoute?.route_name ?? meta.label
              : 'Klik untuk pilih moda atau rute transportasi resmi'
          }
        >
          <Icon size={13} strokeWidth={1.75} className="text-primary-600 shrink-0" />
          <span className="truncate max-w-[180px]">
            {activeRoute ? activeRoute.route_name : meta.label}
          </span>
          {activeRoute?.fare_from ? (
            <>
              <span className="text-stone-400">•</span>
              <span className="text-primary-700 font-semibold">
                Rp {activeRoute.fare_from.toLocaleString('id-ID')}
              </span>
            </>
          ) : null}
          <span className="text-stone-400">•</span>
          <span>{currentDuration} mnt</span>
          {!isReadOnly && (
            <ChevronDown
              size={12}
              className={`text-stone-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            />
          )}
        </button>
      </div>

      {isOpen && !isReadOnly && (
        <div className="ml-2.5 p-3 rounded-xl bg-white border border-stone-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-800">
              Moda & Durasi Perjalanan
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-stone-400 hover:text-stone-700 p-0.5 cursor-pointer"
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
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'bg-surface-subtle text-stone-700 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  <OptIcon size={12} strokeWidth={1.75} />
                  <span>{opt.label}</span>
                </button>
              )
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-medium text-stone-600 block mb-1">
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
                className="w-full h-8 rounded-lg bg-white border border-stone-300 px-2.5 text-xs text-stone-900 focus:outline-none focus:border-primary-600"
              />
            </div>

            <div>
              <label className="text-[11px] font-medium text-stone-600 block mb-1">
                Catatan transit (opsional)
              </label>
              <input
                type="text"
                value={currentNotes}
                onChange={(e) => emitChange({ notes: e.target.value || null })}
                placeholder="cth: Turun di Halte Malioboro 1"
                className="w-full h-8 rounded-lg bg-white border border-stone-300 px-2.5 text-xs text-stone-900 focus:outline-none focus:border-primary-600"
              />
            </div>
          </div>

          {transportRoutes.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-stone-200">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-stone-700">
                  Rute Transportasi Resmi (Pemda)
                </span>
                {currentRouteId && (
                  <button
                    type="button"
                    onClick={() => emitChange({ transport_route_id: null })}
                    className="text-[11px] font-semibold text-error hover:underline cursor-pointer"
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
                      className={`w-full text-left p-2 rounded-lg border transition-colors cursor-pointer space-y-0.5 ${
                        selected
                          ? 'bg-primary-50 border-primary-300'
                          : 'bg-surface-subtle border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-stone-900 truncate">
                          {route.route_name}
                        </span>
                        <Badge variant="primary" className="text-[10px]">
                          Resmi
                        </Badge>
                      </div>
                      <p className="text-[11px] text-stone-500 truncate">
                        {route.city} •{' '}
                        {route.fare_from !== null
                          ? `Rp ${route.fare_from.toLocaleString('id-ID')}`
                          : 'Tarif standar'}{' '}
                        • Tiap {route.frequency_minutes ?? 15} mnt
                      </p>
                      {route.stops.length > 0 && (
                        <p className="text-[10px] text-stone-400 truncate">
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
