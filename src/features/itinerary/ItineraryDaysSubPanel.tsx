import { useState } from 'react'
import {
  Bike,
  Bus,
  Car,
  ChevronDown,
  ChevronUp,
  Clock,
  Footprints,
  GripVertical,
  Landmark,
  Plus,
  Train,
  Trash2,
} from 'lucide-react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import type { Itinerary, ItineraryDay, ItineraryItem, MobilityMode } from '@/types/itinerary'
import { handleImageError } from '@/lib/imageFallback'
import { Button } from '@/components/ui'
import { SortableItem } from './SortableItem'

interface ItineraryDaysSubPanelProps {
  itinerary: Itinerary
  isReadOnly?: boolean
  onAddDay: () => void
  onOpenAddPOIModal: (dayId: string) => void
  onRemoveItem: (dayId: string, itemId: string) => void
  onMoveItem: (dayId: string, itemId: string, direction: 'up' | 'down') => void
  onReorderItem?: (dayId: string, activeId: string, overId: string) => void
  onUpdateItemDetails?: (dayId: string, itemId: string, updates: Partial<ItineraryItem>) => void
  onCycleTransitMode: (dayId: string, itemId: string) => void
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

export function ItineraryDaysSubPanel({
  itinerary,
  isReadOnly = false,
  onAddDay,
  onOpenAddPOIModal,
  onRemoveItem,
  onMoveItem,
  onReorderItem,
  onUpdateItemDetails,
  onCycleTransitMode,
}: ItineraryDaysSubPanelProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const [expandedDayId, setExpandedDayId] = useState<string>(
    itinerary.days?.[0]?.id || ''
  )
  const [editingItemId, setEditingItemId] = useState<string | null>(null)

  const toggleExpand = (dayId: string) => {
    setExpandedDayId((prev) => (prev === dayId ? '' : dayId))
  }

  const totalStops =
    itinerary.days?.reduce((acc, d) => acc + (d.items?.length ?? 0), 0) ?? 0

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-surface">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-stone-900">Rute Harian</h2>
          <p className="text-xs text-stone-500 mt-0.5">
            {itinerary.days?.length || 0} Hari • {totalStops} Destinasi
          </p>
        </div>

        {!isReadOnly && (
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Plus size={14} strokeWidth={2} />}
            onClick={onAddDay}
          >
            Tambah Hari
          </Button>
        )}
      </div>

      {/* Days Accordion */}
      <div className="space-y-3">
        {itinerary.days?.map((day: ItineraryDay) => {
          const isExpanded = expandedDayId === day.id

          return (
            <div
              key={day.id}
              className="bg-surface-card border border-stone-200 rounded-2xl shadow-xs overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggleExpand(day.id)}
                className={`w-full px-4 py-3.5 flex items-center justify-between text-left transition-colors cursor-pointer ${
                  isExpanded
                    ? 'bg-primary-50/70 border-b border-stone-200 text-stone-900'
                    : 'bg-surface-card text-stone-900 hover:bg-stone-50'
                }`}
              >
                <div className="min-w-0 pr-3">
                  <span className="text-sm font-semibold text-stone-900 truncate block">
                    Hari {day.day_number} — {day.title || `Rencana Hari ${day.day_number}`}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-stone-500 shrink-0">
                  <span>{day.items.length} Tempat</span>
                  {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              </button>

              {isExpanded && (
                <div className="p-3.5 space-y-3">
                  {day.items.length === 0 ? (
                    <div className="p-6 text-center rounded-xl border border-dashed border-stone-300 bg-surface">
                      <p className="text-xs text-stone-500 mb-3">
                        Belum ada destinasi di hari ini.
                      </p>
                      {!isReadOnly && (
                        <Button
                          variant="primary"
                          size="sm"
                          leftIcon={<Plus size={14} strokeWidth={2} />}
                          onClick={() => onOpenAddPOIModal(day.id)}
                        >
                          Tambah Tempat
                        </Button>
                      )}
                    </div>
                  ) : (
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragEnd={(event: DragEndEvent) => {
                        const { active, over } = event
                        if (over && active.id !== over.id) {
                          onReorderItem?.(day.id, active.id.toString(), over.id.toString())
                        }
                      }}
                    >
                      <SortableContext
                        items={day.items.map((i) => i.id)}
                        strategy={verticalListSortingStrategy}
                      >
                        {day.items.map((item: ItineraryItem, itemIdx: number) => {
                          const coverUrl = item.poi_snapshot?.cover_image_url || null
                          const transitMode: MobilityMode =
                            item.transit_to_next?.mode ?? 'car'
                          const transitMeta = TRANSIT_META[transitMode] ?? TRANSIT_META.car
                          const CurrentTransitIcon = transitMeta.icon
                          const isEditingItem = editingItemId === item.id

                          return (
                            <SortableItem key={item.id} id={item.id} disabled={isReadOnly}>
                              {(listeners, attributes) => (
                                <div className="relative">
                                  {/* Stop Card */}
                                  <div className="bg-surface border border-stone-200 rounded-xl p-3 flex gap-3 hover:border-stone-300 transition-colors">
                                    {/* Drag handle & Move buttons */}
                                    {!isReadOnly && (
                                      <div className="flex flex-col items-center justify-between shrink-0 py-0.5 text-stone-400">
                                        <button
                                          type="button"
                                          className="cursor-grab active:cursor-grabbing hover:text-stone-700 p-0.5"
                                          title="Seret untuk urutkan"
                                          aria-label="Seret untuk urutkan"
                                          {...attributes}
                                          {...listeners}
                                        >
                                          <GripVertical size={15} strokeWidth={1.75} />
                                        </button>

                                        <div className="flex flex-col gap-0.5">
                                          {itemIdx > 0 && (
                                            <button
                                              type="button"
                                              onClick={() => onMoveItem(day.id, item.id, 'up')}
                                              className="text-stone-500 hover:text-primary-600 cursor-pointer p-0.5"
                                              title="Geser ke atas"
                                              aria-label="Geser ke atas"
                                            >
                                              <ChevronUp size={14} strokeWidth={2} />
                                            </button>
                                          )}
                                          {itemIdx < day.items.length - 1 && (
                                            <button
                                              type="button"
                                              onClick={() => onMoveItem(day.id, item.id, 'down')}
                                              className="text-stone-500 hover:text-primary-600 cursor-pointer p-0.5"
                                              title="Geser ke bawah"
                                              aria-label="Geser ke bawah"
                                            >
                                              <ChevronDown size={14} strokeWidth={2} />
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                    )}

                                    {/* Number Badge */}
                                    <div className="w-6 h-6 rounded-full bg-primary-600 text-white text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                                      {itemIdx + 1}
                                    </div>

                                    {/* Main Details */}
                                    <div className="min-w-0 flex-1 space-y-1">
                                      <h4 className="text-sm font-semibold text-stone-900 truncate">
                                        {item.title}
                                      </h4>
                                      <p className="text-xs text-stone-500 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono">
                                        <span className="inline-flex items-center gap-1">
                                          <Clock size={12} strokeWidth={1.75} />
                                          <span>{item.start_time || '09:00'} WIB</span>
                                        </span>
                                        <span>•</span>
                                        <span>{item.duration_minutes ?? 60} mnt</span>
                                        {item.poi_snapshot?.entrance_fee ? (
                                          <>
                                            <span>•</span>
                                            <span className="text-primary-700 font-medium">
                                              Rp {item.poi_snapshot.entrance_fee.toLocaleString('id-ID')}
                                            </span>
                                          </>
                                        ) : null}
                                      </p>

                                      <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                                        {item.description ||
                                          item.poi_snapshot?.description ||
                                          'Destinasi pilihan pada rute perjalanan.'}
                                      </p>

                                      {!isReadOnly && (
                                        <div className="pt-1">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setEditingItemId(isEditingItem ? null : item.id)
                                            }
                                            className="text-xs font-medium text-primary-600 hover:text-primary-700 cursor-pointer"
                                          >
                                            {isEditingItem ? 'Tutup detail' : 'Ubah waktu & catatan'}
                                          </button>
                                        </div>
                                      )}

                                      {isEditingItem && !isReadOnly && onUpdateItemDetails && (
                                        <div className="mt-2 pt-2.5 border-t border-stone-200 grid grid-cols-2 gap-2.5">
                                          <div>
                                            <label className="text-[11px] font-medium text-stone-600 block mb-1">
                                              Jam Mulai
                                            </label>
                                            <input
                                              type="time"
                                              value={item.start_time || '09:00'}
                                              onChange={(e) =>
                                                onUpdateItemDetails(day.id, item.id, {
                                                  start_time: e.target.value,
                                                })
                                              }
                                              className="w-full h-8 rounded-lg bg-white border border-stone-300 px-2 text-xs text-stone-900"
                                            />
                                          </div>
                                          <div>
                                            <label className="text-[11px] font-medium text-stone-600 block mb-1">
                                              Durasi (menit)
                                            </label>
                                            <input
                                              type="number"
                                              min={15}
                                              step={15}
                                              value={item.duration_minutes ?? 60}
                                              onChange={(e) =>
                                                onUpdateItemDetails(day.id, item.id, {
                                                  duration_minutes: Math.max(
                                                    15,
                                                    Number(e.target.value) || 60
                                                  ),
                                                })
                                              }
                                              className="w-full h-8 rounded-lg bg-white border border-stone-300 px-2 text-xs text-stone-900"
                                            />
                                          </div>
                                          <div className="col-span-2">
                                            <label className="text-[11px] font-medium text-stone-600 block mb-1">
                                              Catatan
                                            </label>
                                            <input
                                              type="text"
                                              value={item.description || ''}
                                              onChange={(e) =>
                                                onUpdateItemDetails(day.id, item.id, {
                                                  description: e.target.value,
                                                })
                                              }
                                              placeholder="Catatan singkat kunjungan..."
                                              className="w-full h-8 rounded-lg bg-white border border-stone-300 px-2.5 text-xs text-stone-900"
                                            />
                                          </div>
                                        </div>
                                      )}
                                    </div>

                                    {/* Thumbnail & Delete */}
                                    <div className="flex flex-col items-end justify-between shrink-0 gap-2">
                                      <div className="w-14 h-14 rounded-xl bg-stone-100 border border-stone-200 overflow-hidden">
                                        {coverUrl ? (
                                          <img
                                            src={coverUrl}
                                            alt={item.title}
                                            referrerPolicy="no-referrer"
                                            onError={handleImageError}
                                            className="w-full h-full object-cover"
                                          />
                                        ) : (
                                          <div className="w-full h-full flex items-center justify-center text-stone-400">
                                            <Landmark size={20} strokeWidth={1.75} />
                                          </div>
                                        )}
                                      </div>

                                      {!isReadOnly && (
                                        <button
                                          type="button"
                                          onClick={() => onRemoveItem(day.id, item.id)}
                                          className="inline-flex items-center gap-1 text-xs text-stone-400 hover:text-error cursor-pointer transition-colors"
                                          title="Hapus titik"
                                          aria-label={`Hapus ${item.title}`}
                                        >
                                          <Trash2 size={14} strokeWidth={1.75} />
                                        </button>
                                      )}
                                    </div>
                                  </div>

                                  {/* Transit Connector Pill */}
                                  {itemIdx < day.items.length - 1 && (
                                    <div className="flex items-center gap-2 my-2 pl-6">
                                      <div className="h-4 w-px bg-stone-300 ml-2.5" />
                                      <button
                                        type="button"
                                        disabled={isReadOnly}
                                        onClick={() => onCycleTransitMode(day.id, item.id)}
                                        className="h-7 px-3 rounded-full bg-white hover:bg-stone-100 border border-stone-200 text-xs font-medium text-stone-600 inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-default"
                                        title={
                                          isReadOnly
                                            ? transitMeta.label
                                            : 'Klik untuk ubah moda transportasi'
                                        }
                                      >
                                        <CurrentTransitIcon size={13} strokeWidth={1.75} className="text-primary-600" />
                                        <span>{transitMeta.label}</span>
                                        <span className="text-stone-400">•</span>
                                        <span>{item.transit_to_next?.duration_minutes ?? 15} mnt</span>
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )}
                            </SortableItem>
                          )
                        })}
                      </SortableContext>
                    </DndContext>
                  )}

                  {!isReadOnly && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      leftIcon={<Plus size={14} strokeWidth={2} />}
                      onClick={() => onOpenAddPOIModal(day.id)}
                    >
                      Tambah Tempat ke Hari {day.day_number}
                    </Button>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
