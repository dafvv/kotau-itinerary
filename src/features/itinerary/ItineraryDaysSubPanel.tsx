import { useState, type ReactNode } from 'react'
import {
  ChevronDown,
  ChevronUp,
  Clock,
  GripVertical,
  Landmark,
  Plus,
  Trash2,
} from 'lucide-react'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import type { Itinerary, ItineraryDay, ItineraryItem } from '@/types/itinerary'
import type { TransportRoute } from '@/types/listing'
import { handleImageError } from '@/lib/imageFallback'
import { Button } from '@/components/ui'
import { SortableItem } from './SortableItem'
import { TransitLegSelector } from './TransitLegSelector'

interface ItineraryDaysSubPanelProps {
  itinerary: Itinerary
  transportRoutes?: TransportRoute[]
  isReadOnly?: boolean
  onAddDay: () => void
  onOpenAddPOIModal: (dayId: string) => void
  onRemoveItem: (dayId: string, itemId: string) => void
  onMoveItem: (dayId: string, itemId: string, direction: 'up' | 'down') => void
  onDragMoveItem?: (
    itemId: string,
    fromDayId: string,
    toDayId: string,
    targetIndex: number
  ) => void
  onUpdateItemDetails?: (dayId: string, itemId: string, updates: Partial<ItineraryItem>) => void
  onUpdateTransit?: (
    dayId: string,
    itemId: string,
    transit: NonNullable<ItineraryItem['transit_to_next']>
  ) => void
}

const DAY_PASTEL_THEMES = [
  {
    header: 'bg-pastel-sky/75 border-pastel-sky-border',
    badge: 'bg-surface-card/90 text-pastel-sky-ink border-pastel-sky-border',
    count: 'text-pastel-sky-ink/80',
  },
  {
    header: 'bg-pastel-butter/75 border-pastel-butter-border',
    badge: 'bg-surface-card/90 text-pastel-butter-ink border-pastel-butter-border',
    count: 'text-pastel-butter-ink/80',
  },
  {
    header: 'bg-pastel-sage/75 border-pastel-sage-border',
    badge: 'bg-surface-card/90 text-pastel-sage-ink border-pastel-sage-border',
    count: 'text-pastel-sage-ink/80',
  },
  {
    header: 'bg-pastel-peach/75 border-pastel-peach-border',
    badge: 'bg-surface-card/90 text-pastel-peach-ink border-pastel-peach-border',
    count: 'text-pastel-peach-ink/80',
  },
  {
    header: 'bg-pastel-lavender/75 border-pastel-lavender-border',
    badge: 'bg-surface-card/90 text-pastel-lavender-ink border-pastel-lavender-border',
    count: 'text-pastel-lavender-ink/80',
  },
] as const

function DroppableDayContainer({
  dayId,
  disabled,
  children,
}: {
  dayId: string
  disabled: boolean
  children: ReactNode
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `day-drop-${dayId}`,
    disabled,
    data: { type: 'day', dayId },
  })

  return (
    <div
      ref={setNodeRef}
      className={`p-3.5 space-y-3 transition-colors rounded-b-3xl ${
        isOver ? 'bg-pastel-sky/35 ring-2 ring-inset ring-primary-300' : ''
      }`}
    >
      {children}
    </div>
  )
}

export function ItineraryDaysSubPanel({
  itinerary,
  transportRoutes = [],
  isReadOnly = false,
  onAddDay,
  onOpenAddPOIModal,
  onRemoveItem,
  onMoveItem,
  onDragMoveItem,
  onUpdateItemDetails,
  onUpdateTransit,
}: ItineraryDaysSubPanelProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const [collapsedDayIds, setCollapsedDayIds] = useState<Set<string>>(() => new Set())
  const [editingItemId, setEditingItemId] = useState<string | null>(null)
  const [activeDragItem, setActiveDragItem] = useState<ItineraryItem | null>(null)

  const toggleExpand = (dayId: string) => {
    setCollapsedDayIds((prev) => {
      const next = new Set(prev)
      if (next.has(dayId)) {
        next.delete(dayId)
      } else {
        next.add(dayId)
      }
      return next
    })
  }

  const handleDragStart = (event: DragStartEvent) => {
    const activeId = event.active.id.toString()
    for (const day of itinerary.days ?? []) {
      const found = day.items.find((item) => item.id === activeId)
      if (found) {
        setActiveDragItem(found)
        break
      }
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragItem(null)
    const { active, over } = event
    if (!over || active.id === over.id || !onDragMoveItem) return

    const activeId = active.id.toString()
    const overId = over.id.toString()

    const sourceDay = itinerary.days?.find((d) => d.items.some((i) => i.id === activeId))
    if (!sourceDay) return

    const overData = over.data.current as { type?: string; dayId?: string } | undefined
    let toDayId = overData?.dayId
    if (!toDayId && overId.startsWith('day-drop-')) {
      toDayId = overId.slice('day-drop-'.length)
    }
    if (!toDayId) {
      toDayId = itinerary.days?.find((d) => d.items.some((i) => i.id === overId))?.id
    }
    if (!toDayId) return

    const targetDay = itinerary.days?.find((d) => d.id === toDayId)
    if (!targetDay) return

    let targetIndex: number
    if (overId.startsWith('day-drop-') || overData?.type === 'day') {
      targetIndex = targetDay.items.length
    } else {
      const overIdx = targetDay.items.findIndex((i) => i.id === overId)
      targetIndex = overIdx >= 0 ? overIdx : targetDay.items.length
    }

    if (sourceDay.id === toDayId) {
      const fromIndex = sourceDay.items.findIndex((i) => i.id === activeId)
      if (fromIndex === targetIndex) return
    }

    onDragMoveItem(activeId, sourceDay.id, toDayId, targetIndex)
  }

  const totalStops =
    itinerary.days?.reduce((acc, d) => acc + (d.items?.length ?? 0), 0) ?? 0

  return (
    <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4 bg-surface">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-semibold text-ink-900">Rute Harian</h2>
          <p className="text-xs text-ink-500 mt-0.5 tabular-nums">
            {itinerary.days?.length || 0} Hari • {totalStops} Destinasi
          </p>
        </div>

        {!isReadOnly && (
          <Button
            variant="secondary"
            size="sm"
            pill
            leftIcon={<Plus size={14} strokeWidth={2.2} />}
            onClick={onAddDay}
          >
            Tambah Hari
          </Button>
        )}
      </div>

      {/* Days Accordion wrapped in a single cross-day DndContext */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="space-y-3.5">
          {itinerary.days?.map((day: ItineraryDay, dayIndex: number) => {
            const isExpanded = !collapsedDayIds.has(day.id)
            const theme = DAY_PASTEL_THEMES[(day.day_number - 1 + dayIndex) % DAY_PASTEL_THEMES.length]

            return (
              <div
                key={day.id}
                className="bg-surface-card border border-ink-200/80 rounded-3xl shadow-xs overflow-hidden"
              >
                {/* Day Header Strip */}
                <div
                  className={`px-3.5 sm:px-4 py-3 flex items-center justify-between gap-2 transition-colors ${
                    theme.header
                  } ${isExpanded ? 'border-b' : ''}`}
                >
                  <button
                    type="button"
                    onClick={() => toggleExpand(day.id)}
                    aria-expanded={isExpanded}
                    className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30 rounded-xl"
                  >
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-ui-round font-semibold shrink-0 tabular-nums ${theme.badge}`}
                    >
                      Hari {day.day_number}
                    </span>
                    <div className="min-w-0">
                      <span className="font-display text-sm font-semibold text-ink-900 truncate block">
                        {day.title || `Rencana Hari ${day.day_number}`}
                      </span>
                      <span className={`text-[11px] font-medium tabular-nums ${theme.count}`}>
                        {day.items.length} Tempat
                      </span>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() => onOpenAddPOIModal(day.id)}
                        className="inline-flex items-center gap-1 h-8 px-3 rounded-full bg-surface-card/95 hover:bg-surface-card border border-ink-200/80 text-ink-900 text-xs font-ui-round font-semibold shadow-xs transition-colors cursor-pointer"
                        aria-label={`Tambah tempat ke Hari ${day.day_number}`}
                      >
                        <Plus size={13} strokeWidth={2.2} aria-hidden="true" />
                        <span className="hidden sm:inline">Tambah Tempat</span>
                        <span className="sm:hidden">Tempat</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleExpand(day.id)}
                      aria-label={
                        isExpanded
                          ? `Lipat Hari ${day.day_number}`
                          : `Buka Hari ${day.day_number}`
                      }
                      className="w-8 h-8 rounded-full bg-surface-card/70 hover:bg-surface-card text-ink-700 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <DroppableDayContainer dayId={day.id} disabled={isReadOnly}>
                    {day.items.length === 0 ? (
                      <div className="p-6 text-center rounded-2xl border border-dashed border-ink-200 bg-surface-cream">
                        <p className="text-xs text-ink-500 mb-3">
                          Belum ada destinasi di hari ini. Seret tempat ke sini atau tambahkan baru.
                        </p>
                        {!isReadOnly && (
                          <Button
                            variant="primary"
                            size="sm"
                            pill
                            leftIcon={<Plus size={14} strokeWidth={2.2} />}
                            onClick={() => onOpenAddPOIModal(day.id)}
                          >
                            Tambah Tempat
                          </Button>
                        )}
                      </div>
                    ) : (
                      <SortableContext
                        items={day.items.map((i) => i.id)}
                        strategy={verticalListSortingStrategy}
                      >
                        {day.items.map((item: ItineraryItem, itemIdx: number) => {
                          const coverUrl = item.poi_snapshot?.cover_image_url || null
                          const isEditingItem = editingItemId === item.id

                          return (
                            <SortableItem
                              key={item.id}
                              id={item.id}
                              dayId={day.id}
                              disabled={isReadOnly}
                            >
                              {(listeners, attributes) => (
                                <div className="relative">
                                  {/* Stop Card */}
                                  <div className="bg-surface-card border border-ink-200/80 rounded-2xl p-3 flex gap-2.5 sm:gap-3 shadow-xs hover:border-primary-200 transition-colors">
                                    {/* Drag handle & Move buttons */}
                                    {!isReadOnly && (
                                      <div className="flex flex-col items-center justify-between shrink-0 py-0.5 text-ink-400">
                                        <button
                                          type="button"
                                          className="touch-none cursor-grab active:cursor-grabbing hover:text-ink-800 p-0.5 rounded-lg"
                                          title="Seret untuk urutkan"
                                          aria-label={`Seret ${item.title} untuk urutkan`}
                                          {...attributes}
                                          {...listeners}
                                        >
                                          <GripVertical size={15} strokeWidth={1.85} />
                                        </button>

                                        <div className="flex flex-col gap-0.5">
                                          {itemIdx > 0 && (
                                            <button
                                              type="button"
                                              onClick={() => onMoveItem(day.id, item.id, 'up')}
                                              className="text-ink-500 hover:text-primary-600 cursor-pointer p-0.5 rounded"
                                              title="Geser ke atas"
                                              aria-label={`Geser ${item.title} ke atas`}
                                            >
                                              <ChevronUp size={14} strokeWidth={2} />
                                            </button>
                                          )}
                                          {itemIdx < day.items.length - 1 && (
                                            <button
                                              type="button"
                                              onClick={() => onMoveItem(day.id, item.id, 'down')}
                                              className="text-ink-500 hover:text-primary-600 cursor-pointer p-0.5 rounded"
                                              title="Geser ke bawah"
                                              aria-label={`Geser ${item.title} ke bawah`}
                                            >
                                              <ChevronDown size={14} strokeWidth={2} />
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                    )}

                                    {/* Number Badge */}
                                    <div className="w-6 h-6 rounded-full bg-primary-600 text-white text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums shadow-xs">
                                      {itemIdx + 1}
                                    </div>

                                    {/* Main Details */}
                                    <div className="min-w-0 flex-1 space-y-1">
                                      <h4 className="font-display text-sm font-semibold text-ink-900 truncate">
                                        {item.title}
                                      </h4>
                                      <p className="text-xs text-ink-500 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                                        <span className="inline-flex items-center gap-1">
                                          <Clock size={12} strokeWidth={1.85} aria-hidden="true" />
                                          <span>{item.start_time || '09:00'} WIB</span>
                                        </span>
                                        <span aria-hidden="true">•</span>
                                        <span>{item.duration_minutes ?? 60} mnt</span>
                                        {item.poi_snapshot?.entrance_fee ? (
                                          <>
                                            <span aria-hidden="true">•</span>
                                            <span className="text-primary-700 font-semibold">
                                              Rp {item.poi_snapshot.entrance_fee.toLocaleString('id-ID')}
                                            </span>
                                          </>
                                        ) : null}
                                      </p>

                                      <p className="text-xs text-ink-600 line-clamp-2 leading-relaxed">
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
                                            className="text-xs font-ui-round font-semibold text-primary-600 hover:text-primary-700 cursor-pointer"
                                          >
                                            {isEditingItem ? 'Tutup detail' : 'Ubah waktu & catatan'}
                                          </button>
                                        </div>
                                      )}

                                      {isEditingItem && !isReadOnly && onUpdateItemDetails && (
                                        <div className="mt-2 pt-2.5 border-t border-ink-200/75 grid grid-cols-2 gap-2.5">
                                          <div>
                                            <label className="text-[11px] font-medium font-ui-round text-ink-600 block mb-1">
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
                                              className="w-full h-9 rounded-xl bg-surface-subtle/70 border border-ink-200 px-2.5 text-xs text-ink-900 tabular-nums focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/12"
                                            />
                                          </div>
                                          <div>
                                            <label className="text-[11px] font-medium font-ui-round text-ink-600 block mb-1">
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
                                              className="w-full h-9 rounded-xl bg-surface-subtle/70 border border-ink-200 px-2.5 text-xs text-ink-900 tabular-nums focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/12"
                                            />
                                          </div>
                                          <div className="col-span-2">
                                            <label className="text-[11px] font-medium font-ui-round text-ink-600 block mb-1">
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
                                              className="w-full h-9 rounded-xl bg-surface-subtle/70 border border-ink-200 px-2.5 text-xs text-ink-900 placeholder:text-ink-400 focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/12"
                                            />
                                          </div>
                                        </div>
                                      )}
                                    </div>

                                    {/* Thumbnail & Delete */}
                                    <div className="flex flex-col items-end justify-between shrink-0 gap-2">
                                      <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-xl bg-surface-subtle border border-ink-200/80 overflow-hidden">
                                        {coverUrl ? (
                                          <img
                                            src={coverUrl}
                                            alt={item.title}
                                            referrerPolicy="no-referrer"
                                            onError={handleImageError}
                                            className="w-full h-full object-cover"
                                          />
                                        ) : (
                                          <div className="w-full h-full flex items-center justify-center text-ink-400">
                                            <Landmark size={20} strokeWidth={1.75} />
                                          </div>
                                        )}
                                      </div>

                                      {!isReadOnly && (
                                        <button
                                          type="button"
                                          onClick={() => onRemoveItem(day.id, item.id)}
                                          className="w-7 h-7 rounded-full flex items-center justify-center text-ink-400 hover:text-error hover:bg-pastel-blush cursor-pointer transition-colors"
                                          title={`Hapus ${item.title}`}
                                          aria-label={`Hapus ${item.title}`}
                                        >
                                          <Trash2 size={14} strokeWidth={1.85} />
                                        </button>
                                      )}
                                    </div>
                                  </div>

                                  {/* Transit Connector Selector */}
                                  {itemIdx < day.items.length - 1 && (
                                    <TransitLegSelector
                                      transit={item.transit_to_next}
                                      transportRoutes={transportRoutes}
                                      isReadOnly={isReadOnly}
                                      onChange={(nextTransit) => {
                                        onUpdateTransit?.(day.id, item.id, nextTransit)
                                      }}
                                    />
                                  )}
                                </div>
                              )}
                            </SortableItem>
                          )
                        })}
                      </SortableContext>
                    )}

                    {!isReadOnly && day.items.length > 0 && (
                      <Button
                        variant="outline"
                        size="sm"
                        pill
                        className="w-full"
                        leftIcon={<Plus size={14} strokeWidth={2.2} />}
                        onClick={() => onOpenAddPOIModal(day.id)}
                      >
                        Tambah Tempat ke Hari {day.day_number}
                      </Button>
                    )}
                  </DroppableDayContainer>
                )}
              </div>
            )
          })}
        </div>

        {/* Soft Dashed Pastel Add Day Card */}
        {!isReadOnly && (
          <button
            type="button"
            onClick={onAddDay}
            className="w-full rounded-3xl border-2 border-dashed border-ink-200 hover:border-primary-300 bg-surface-cream hover:bg-pastel-sky/40 text-ink-700 hover:text-primary-700 py-3.5 px-4 flex items-center justify-center gap-2 text-xs sm:text-sm font-ui-round font-semibold transition-colors cursor-pointer"
          >
            <Plus size={16} strokeWidth={2.2} aria-hidden="true" />
            <span>Tambah Hari</span>
          </button>
        )}

        <DragOverlay>
          {activeDragItem ? (
            <div className="bg-surface-card border border-primary-300 rounded-2xl p-3 shadow-lg flex items-center gap-3 w-72 opacity-95">
              <GripVertical size={15} className="text-primary-600 shrink-0" />
              <div className="min-w-0">
                <p className="font-display text-sm font-semibold text-ink-900 truncate">
                  {activeDragItem.title}
                </p>
                <p className="text-xs text-ink-500 tabular-nums">
                  {activeDragItem.duration_minutes ?? 60} mnt
                </p>
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
