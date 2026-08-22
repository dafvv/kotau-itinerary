import { useState } from 'react'
import type { Itinerary, ItineraryDay, ItineraryItem } from '@/types/itinerary'
import { Bike, Bus, Car, ChevronDown, ChevronUp, Clock, Footprints, Landmark, Train } from 'lucide-react'
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { SortableItem } from './SortableItem'

interface ItineraryDaysSubPanelProps {
  itinerary: Itinerary
  onAddDay: () => void
  onOpenAddPOIModal: (dayId: string) => void
  onRemoveItem: (dayId: string, itemId: string) => void
  onMoveItem: (dayId: string, itemId: string, direction: 'up' | 'down') => void
  onReorderItem?: (dayId: string, activeId: string, overId: string) => void
  onUpdateItemDetails?: (dayId: string, itemId: string, updates: Partial<ItineraryItem>) => void
  onCycleTransitMode: (dayId: string, itemId: string) => void
}

export function ItineraryDaysSubPanel({
  itinerary,
  onAddDay,
  onOpenAddPOIModal,
  onRemoveItem,
  onMoveItem,
  onReorderItem,
  onCycleTransitMode
}: ItineraryDaysSubPanelProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const [expandedDayId, setExpandedDayId] = useState<string>(
    itinerary.days?.[0]?.id || ''
  )

  const toggleExpand = (dayId: string) => {
    setExpandedDayId((prev) => (prev === dayId ? '' : dayId))
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-neutral-100">
      {/* Header with Add Day Button */}
      <div className="flex items-center justify-between pb-3 border-b-2 border-neutral-900">
        <div>
          <h2 className="font-display text-base font-black uppercase tracking-tight text-neutral-900">
            Susunan Perjalanan
          </h2>
          <p className="text-xs font-bold text-neutral-600 uppercase tracking-wider mt-0.5">
            {itinerary.days?.length || 1} Hari • {itinerary.days?.reduce((acc, d) => acc + d.items.length, 0)} Stops
          </p>
        </div>

        <button
          onClick={onAddDay}
          className="h-[34px] px-3.5 bg-bauhaus-yellow hover:bg-bauhaus-yellow/90 text-neutral-900 border-2 border-neutral-900 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all rounded-none"
        >
          <span>+</span> Tambah Hari
        </button>
      </div>

      {/* Days Accordion List */}
      <div className="space-y-3">
        {itinerary.days?.map((day: ItineraryDay) => {
          const isExpanded = expandedDayId === day.id

          return (
            <div key={day.id} className="bg-white border-2 border-neutral-900 shadow-hard-sm rounded-none">
              {/* Day Header (Figma 37:246 & 37:249) */}
              <button
                type="button"
                onClick={() => toggleExpand(day.id)}
                className={`w-full h-[46px] px-4 flex items-center justify-between cursor-pointer text-left transition-all ${
                  isExpanded
                    ? 'bg-bauhaus-yellow border-b-2 border-neutral-900 text-neutral-900 font-black'
                    : 'bg-white text-neutral-900 hover:bg-neutral-50 font-bold'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <span className="text-xs uppercase tracking-wider font-black">
                    Hari {day.day_number} — {day.title || `Destinasi Hari ${day.day_number}`}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider shrink-0">
                  <span>{day.items.length} Stops</span>
                  <span>{isExpanded ? '▴' : '▾'}</span>
                </div>
              </button>

              {/* Day Content (Expanded) */}
              {isExpanded && (
                <div className="p-3 space-y-3 bg-white">
                  {day.items.length === 0 ? (
                    <div className="p-5 text-center border-2 border-dashed border-neutral-900 bg-neutral-50">
                      <p className="text-xs font-bold text-neutral-600 uppercase tracking-wider mb-3">
                        Belum ada destinasi di hari ini.
                      </p>
                      <button
                        onClick={() => onOpenAddPOIModal(day.id)}
                        className="px-4 py-2 bg-bauhaus-blue text-white text-xs font-black uppercase tracking-widest border-2 border-neutral-900 shadow-hard-sm hover:bg-bauhaus-blue/90 active:translate-x-[1px] active:translate-y-[1px] active:shadow-none cursor-pointer rounded-none"
                      >
                        + Tambah Destinasi Pertama
                      </button>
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
                      <SortableContext items={day.items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
                        {day.items.map((item: ItineraryItem, itemIdx: number) => {
                          const coverUrl =
                            item.poi_snapshot?.cover_image_url ||
                            (item.poi_id && /^[0-9a-f-]{36}$/i.test(item.poi_id)
                              ? `https://klncaeynmhvbiolugbft.supabase.co/storage/v1/object/public/pois/${item.poi_id}.jpg`
                              : null)

                          const transitMode = item.transit_to_next?.mode || 'rental'
                          const transitModes: Record<string, { label: string; icon: any }> = {
                            rental: { label: 'Mobil', icon: Car },
                            motor: { label: 'Motor', icon: Bike },
                            walking: { label: 'Jalan', icon: Footprints },
                            angkot: { label: 'Angkot', icon: Car },
                            bus: { label: 'Bus', icon: Bus },
                            train: { label: 'Kereta', icon: Train }
                          }
                          const CurrentTransitIcon = (transitModes[transitMode] || transitModes.rental).icon
                          const currentTransitLabel = (transitModes[transitMode] || transitModes.rental).label

                          return (
                            <SortableItem key={item.id} id={item.id}>
                              {(listeners, attributes) => (
                                <div className="relative">
                                  {/* Stop Card */}
                                  <div className="bg-neutral-50 border-2 border-neutral-900 p-3 flex gap-3 shadow-hard-sm relative group">
                                    {/* Drag handle & Move tools */}
                                    <div className="flex flex-col items-center justify-between shrink-0 py-1 text-neutral-500">
                                      <span
                                        className="text-xs select-none cursor-grab font-black"
                                        title="Drag to reorder"
                                        {...attributes}
                                        {...listeners}
                                      >
                                        ⋮⋮
                                      </span>
                                      <div className="flex flex-col gap-0.5 mt-1">
                                        {itemIdx > 0 && (
                                          <button
                                            onClick={() => onMoveItem(day.id, item.id, 'up')}
                                            className="text-neutral-900 hover:text-bauhaus-blue cursor-pointer p-0.5"
                                            title="Geser ke atas"
                                          >
                                    <ChevronUp size={14} strokeWidth={2.5} />
                                  </button>
                                )}
                                {itemIdx < day.items.length - 1 && (
                                  <button
                                    onClick={() => onMoveItem(day.id, item.id, 'down')}
                                    className="text-neutral-900 hover:text-bauhaus-blue cursor-pointer p-0.5"
                                    title="Geser ke bawah"
                                  >
                                    <ChevronDown size={14} strokeWidth={2.5} />
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Badge */}
                            <div className="size-[24px] bg-bauhaus-blue border border-neutral-900 text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                              {itemIdx + 1}
                            </div>

                            {/* Main Details */}
                            <div className="min-w-0 flex-1">
                              <h4 className="font-display font-black text-xs uppercase tracking-tight text-neutral-900 truncate mb-1">
                                {item.title}
                              </h4>
                              <p className="text-[11px] font-bold text-neutral-600 mb-1 flex items-center gap-1.5 uppercase tracking-wider">
                                <Clock size={12} strokeWidth={2.5} className="text-neutral-900" />
                                <span>{item.start_time || '08:00'} WIB • Tiket: Rp{((item.poi_snapshot as any)?.entrance_fee || 20000).toLocaleString('id-ID')}</span>
                              </p>
                              <p className="text-xs text-neutral-700 line-clamp-2 leading-relaxed font-medium">
                                {item.description || (item.poi_snapshot as any)?.description || 'Destinasi wisata terkurasi di rute perjalanan.'}
                              </p>
                            </div>

                            {/* Thumbnail & Delete */}
                            <div className="flex flex-col items-end justify-between shrink-0">
                              <div className="size-[58px] bg-neutral-200 border-2 border-neutral-900 overflow-hidden shadow-hard-sm">
                                {coverUrl ? (
                                  <img
                                    src={coverUrl}
                                    alt={item.title}
                                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-bauhaus-blue">
                                    <Landmark size={22} strokeWidth={2} />
                                  </div>
                                )}
                              </div>

                              <button
                                onClick={() => onRemoveItem(day.id, item.id)}
                                className="text-[10px] font-black text-bauhaus-red hover:underline cursor-pointer mt-2 uppercase tracking-wider"
                                title="Hapus stop"
                              >
                                Hapus
                              </button>
                            </div>
                          </div>

                                  {/* Transit Connector Pill (Figma 37:261) */}
                                  {itemIdx < day.items.length - 1 && (
                                    <div className="flex items-center gap-2 my-2.5 pl-8">
                                      <div className="h-4 w-[2px] bg-neutral-900 ml-2" />
                                      <button
                                        type="button"
                                        onClick={() => onCycleTransitMode(day.id, item.id)}
                                        className="h-[30px] px-3 bg-white hover:bg-bauhaus-yellow border-2 border-neutral-900 text-xs font-black uppercase tracking-wider text-neutral-900 flex items-center gap-2 cursor-pointer transition-all shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px]"
                                        title="Klik untuk mengubah moda transportasi"
                                      >
                                        <CurrentTransitIcon size={14} strokeWidth={2.5} />
                                        <span>{currentTransitLabel}</span>
                                        <span>• {item.transit_to_next?.duration_minutes || 15} mnt</span>
                                        <ChevronDown size={14} strokeWidth={2.5} className="text-neutral-900" />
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

                  {/* Add Destination to this Day Button */}
                  <div className="pt-2">
                    <button
                      onClick={() => onOpenAddPOIModal(day.id)}
                      className="w-full h-[38px] bg-white hover:bg-neutral-100 border-2 border-neutral-900 text-xs font-black uppercase tracking-wider text-neutral-900 flex items-center justify-center gap-1.5 shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer rounded-none"
                    >
                      + Tambah Destinasi ke Hari {day.day_number}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
