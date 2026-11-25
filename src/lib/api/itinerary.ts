import { supabase } from '../supabase'
import type { Database, Json } from '@/types/database'
import type {
  CreateItineraryPayload,
  Itinerary,
  ItineraryDay,
  ItineraryItem,
  ItineraryVisibility,
  MobilityMode,
} from '@/types/itinerary'
import type { POICategory } from '@/types/poi'
import { toPostGISLineStringGeoJSON, toPostGISLineStringWKT } from '@/types/geo'

export const INITIAL_POSITION_STEP = 1000
export const MIN_POSITION_GAP = 1e-6

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const VALID_VISIBILITIES: ReadonlySet<string> = new Set<ItineraryVisibility>([
  'private',
  'view_only',
  'collaborative',
])

const VALID_POI_CATEGORIES: ReadonlySet<string> = new Set<POICategory>([
  'destination',
  'culinary',
  'accommodation',
  'transport',
  'activity',
  'shopping',
  'rental',
  'other',
])

const VALID_MOBILITY_MODES: ReadonlySet<string> = new Set<MobilityMode>([
  'walking',
  'motorcycle',
  'car',
  'bicycle',
  'angkot',
  'bus',
  'train',
  'ferry',
  'taxi',
  'ojek',
  'rental',
])

type ItineraryRow = Database['public']['Tables']['itineraries']['Row']
type ItineraryDayRow = Database['public']['Tables']['itinerary_days']['Row']
type ItineraryItemRow = Database['public']['Tables']['itinerary_items']['Row']

type ItineraryDayQueryRow = ItineraryDayRow & {
  items?: ItineraryItemRow[] | null
}

type ItineraryQueryRow = ItineraryRow & {
  days?: ItineraryDayQueryRow[] | null
}

export function isValidUuid(value: string | null | undefined): value is string {
  return typeof value === 'string' && UUID_REGEX.test(value)
}

/**
 * Computes a fractional midpoint position between two adjacent items.
 * When inserting at the start, halves `nextPosition`. When inserting at the end,
 * adds `INITIAL_POSITION_STEP` to `prevPosition`.
 */
export function getMidpointPosition(
  prevPosition?: number | null,
  nextPosition?: number | null
): number {
  const prev =
    typeof prevPosition === 'number' && Number.isFinite(prevPosition) ? prevPosition : null
  const next =
    typeof nextPosition === 'number' && Number.isFinite(nextPosition) ? nextPosition : null

  if (prev === null && next === null) return INITIAL_POSITION_STEP
  if (prev === null && next !== null) return next / 2
  if (prev !== null && next === null) return prev + INITIAL_POSITION_STEP
  return (prev! + next!) / 2
}

/**
 * Returns true if any adjacent items have collapsed below `MIN_POSITION_GAP`
 * or are out of strictly increasing order.
 */
export function needsRebalance(items: ReadonlyArray<{ position: number }>): boolean {
  for (let i = 0; i < items.length; i++) {
    const current = Number(items[i].position)
    if (!Number.isFinite(current) || current <= 0) return true
    if (i > 0) {
      const prev = Number(items[i - 1].position)
      if (current - prev < MIN_POSITION_GAP) return true
    }
  }
  return false
}

/**
 * Re-spaces ordered items cleanly at multiples of `INITIAL_POSITION_STEP` (1000, 2000, ...).
 */
export function rebalancePositions<T extends { position: number }>(items: readonly T[]): T[] {
  return items.map((item, idx) => ({
    ...item,
    position: (idx + 1) * INITIAL_POSITION_STEP,
  }))
}

function parseVisibility(value: string): ItineraryVisibility {
  return VALID_VISIBILITIES.has(value) ? (value as ItineraryVisibility) : 'private'
}

function parseCategory(value: string | null): POICategory | null {
  if (!value) return null
  return VALID_POI_CATEGORIES.has(value) ? (value as POICategory) : 'other'
}

function parsePoiSnapshot(raw: Json | null): ItineraryItem['poi_snapshot'] {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const record = raw as Record<string, unknown>
  if (typeof record.id !== 'string' || typeof record.name !== 'string') return null
  return record as unknown as ItineraryItem['poi_snapshot']
}

function parseTransitToNext(raw: Json | null): ItineraryItem['transit_to_next'] {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const record = raw as Record<string, unknown>
  const modeStr = typeof record.mode === 'string' ? record.mode : 'car'
  const mode: MobilityMode = VALID_MOBILITY_MODES.has(modeStr)
    ? (modeStr as MobilityMode)
    : 'car'

  return {
    mode,
    duration_minutes:
      typeof record.duration_minutes === 'number' ? record.duration_minutes : null,
    listing_id: typeof record.listing_id === 'string' ? record.listing_id : null,
    transport_route_id:
      typeof record.transport_route_id === 'string' ? record.transport_route_id : null,
    notes: typeof record.notes === 'string' ? record.notes : null,
  }
}

function mapItineraryItemRow(row: ItineraryItemRow): ItineraryItem {
  return {
    id: row.id,
    day_id: row.day_id,
    position: Number(row.position),
    poi_id: row.poi_id,
    poi_snapshot: parsePoiSnapshot(row.poi_snapshot),
    title: row.title,
    category: parseCategory(row.category),
    description: row.description,
    duration_minutes: row.duration_minutes,
    start_time: row.start_time,
    transit_to_next: parseTransitToNext(row.transit_to_next),
    created_at: row.created_at,
    updated_at: row.updated_at,
  }
}

function mapItineraryDayRow(row: ItineraryDayQueryRow): ItineraryDay {
  const sortedItems = [...(row.items ?? [])]
    .map(mapItineraryItemRow)
    .sort((a, b) => a.position - b.position)

  return {
    id: row.id,
    itinerary_id: row.itinerary_id,
    day_number: row.day_number,
    title: row.title,
    date: row.date,
    items: sortedItems,
    route_line: toPostGISLineStringGeoJSON(row.route_line),
    created_at: row.created_at,
    updated_at: row.updated_at,
  }
}

function mapItineraryRow(row: ItineraryQueryRow): Itinerary {
  const sortedDays = [...(row.days ?? [])]
    .map(mapItineraryDayRow)
    .sort((a, b) => a.day_number - b.day_number)

  return {
    id: row.id,
    creator_id: row.creator_id,
    title: row.title,
    description: row.description,
    city: row.city,
    cities: row.cities ?? [],
    cover_image_url: row.cover_image_url,
    visibility: parseVisibility(row.visibility),
    edit_token: row.edit_token,
    days: sortedDays,
    duration_days: row.duration_days,
    tags: row.tags ?? [],
    like_count: row.like_count,
    view_count: row.view_count,
    embedded_in_articles: row.embedded_in_articles ?? [],
    last_edited_at: row.last_edited_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
  }
}

export async function fetchUserItineraries(): Promise<Itinerary[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return []

  const { data, error } = await supabase
    .from('itineraries')
    .select('*, days:itinerary_days(*, items:itinerary_items(*))')
    .eq('creator_id', user.id)
    .order('updated_at', { ascending: false })

  if (error) throw error
  return (data ?? []).map((row) => mapItineraryRow(row as unknown as ItineraryQueryRow))
}

export const fetchItineraries = fetchUserItineraries

export async function fetchItineraryById(id: string): Promise<Itinerary | null> {
  const { data, error } = await supabase
    .from('itineraries')
    .select('*, days:itinerary_days(*, items:itinerary_items(*))')
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  return data ? mapItineraryRow(data as unknown as ItineraryQueryRow) : null
}

export async function createItinerary(payload: CreateItineraryPayload): Promise<Itinerary> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk membuat itinerary.')
  }

  const { data: createdItin, error: itinError } = await supabase
    .from('itineraries')
    .insert({
      creator_id: user.id,
      title: payload.title.trim() || 'Rencana Perjalanan Baru',
      description: payload.description || null,
      city: payload.city,
      cities: payload.cities.length > 0 ? payload.cities : [payload.city],
      cover_image_url: payload.cover_image_url || null,
      visibility: payload.visibility || 'private',
      duration_days: 1,
      tags: payload.tags ?? [],
    })
    .select('id')
    .single()

  if (itinError) throw itinError

  const { error: dayError } = await supabase.from('itinerary_days').insert({
    itinerary_id: createdItin.id,
    day_number: 1,
    title: 'Hari ke-1',
  })

  if (dayError) throw dayError

  const hydrated = await fetchItineraryById(createdItin.id)
  if (!hydrated) {
    throw new Error('Gagal memuat itinerary yang baru dibuat.')
  }

  return hydrated
}

export async function deleteItinerary(id: string): Promise<void> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk menghapus itinerary.')
  }

  const { error } = await supabase
    .from('itineraries')
    .delete()
    .eq('id', id)
    .eq('creator_id', user.id)

  if (error) throw error
}

export async function reorderItineraryItem(
  itemId: string,
  dayId: string,
  newPosition: number
): Promise<ItineraryItem> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk mengubah urutan aktivitas.')
  }

  const { data, error } = await supabase
    .from('itinerary_items')
    .update({
      day_id: dayId,
      position: newPosition,
    })
    .eq('id', itemId)
    .select('*')
    .single()

  if (error) throw error
  return mapItineraryItemRow(data)
}

export async function rebalanceDayItems(
  dayId: string,
  orderedItemIds: readonly string[]
): Promise<void> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk menata ulang posisi aktivitas.')
  }

  for (let idx = 0; idx < orderedItemIds.length; idx++) {
    const itemId = orderedItemIds[idx]
    if (!isValidUuid(itemId)) continue

    const { error } = await supabase
      .from('itinerary_items')
      .update({
        day_id: dayId,
        position: (idx + 1) * INITIAL_POSITION_STEP,
      })
      .eq('id', itemId)

    if (error) throw error
  }
}

export async function saveItinerary(itinerary: Itinerary): Promise<Itinerary> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk menyimpan itinerary.')
  }

  const normalizedDays = itinerary.days.map((day, idx) => ({
    ...day,
    day_number: idx + 1,
    items: needsRebalance(day.items) ? rebalancePositions(day.items) : day.items,
  }))

  const nowIso = new Date().toISOString()
  let realItinId: string

  if (isValidUuid(itinerary.id)) {
    const { data: existingItin, error: lookupError } = await supabase
      .from('itineraries')
      .select('id, creator_id')
      .eq('id', itinerary.id)
      .maybeSingle()

    if (lookupError) throw lookupError

    if (!existingItin) {
      const { data: insertedItin, error: insertError } = await supabase
        .from('itineraries')
        .insert({
          id: itinerary.id,
          creator_id: user.id,
          title: itinerary.title.trim() || 'Itinerary Saya',
          description: itinerary.description || null,
          city: itinerary.city || 'Yogyakarta',
          cities:
            itinerary.cities && itinerary.cities.length > 0
              ? itinerary.cities
              : [itinerary.city || 'Yogyakarta'],
          cover_image_url: itinerary.cover_image_url || null,
          visibility: itinerary.visibility || 'private',
          duration_days: normalizedDays.length,
          tags: itinerary.tags ?? [],
          last_edited_at: nowIso,
        })
        .select('id')
        .single()

      if (insertError) throw insertError
      realItinId = insertedItin.id
    } else {
      realItinId = existingItin.id
      if (existingItin.creator_id === user.id) {
        const { error: updateError } = await supabase
          .from('itineraries')
          .update({
            title: itinerary.title.trim() || 'Itinerary Saya',
            description: itinerary.description || null,
            city: itinerary.city || 'Yogyakarta',
            cities:
              itinerary.cities && itinerary.cities.length > 0
                ? itinerary.cities
                : [itinerary.city || 'Yogyakarta'],
            cover_image_url: itinerary.cover_image_url || null,
            visibility: itinerary.visibility || 'private',
            duration_days: normalizedDays.length,
            tags: itinerary.tags ?? [],
            last_edited_at: nowIso,
          })
          .eq('id', realItinId)

        if (updateError) throw updateError
      }
    }
  } else {
    const { data: insertedItin, error: insertError } = await supabase
      .from('itineraries')
      .insert({
        creator_id: user.id,
        title: itinerary.title.trim() || 'Itinerary Saya',
        description: itinerary.description || null,
        city: itinerary.city || 'Yogyakarta',
        cities:
          itinerary.cities && itinerary.cities.length > 0
            ? itinerary.cities
            : [itinerary.city || 'Yogyakarta'],
        cover_image_url: itinerary.cover_image_url || null,
        visibility: itinerary.visibility || 'private',
        duration_days: normalizedDays.length,
        tags: itinerary.tags ?? [],
        last_edited_at: nowIso,
      })
      .select('id')
      .single()

    if (insertError) throw insertError
    realItinId = insertedItin.id
  }

  // 1. Fetch existing days & items so we delete ONLY explicitly removed IDs
  const { data: existingDays, error: existingDaysError } = await supabase
    .from('itinerary_days')
    .select('id, day_number')
    .eq('itinerary_id', realItinId)

  if (existingDaysError) throw existingDaysError

  const existingDayIds = (existingDays ?? []).map((d) => d.id)
  const existingDayIdSet = new Set(existingDayIds)
  const incomingExistingDayIds = new Set(
    normalizedDays.map((d) => d.id).filter((id) => isValidUuid(id) && existingDayIdSet.has(id))
  )

  const removedDayIds = existingDayIds.filter((id) => !incomingExistingDayIds.has(id))
  if (removedDayIds.length > 0) {
    const { error: deleteDaysError } = await supabase
      .from('itinerary_days')
      .delete()
      .in('id', removedDayIds)

    if (deleteDaysError) throw deleteDaysError
  }

  const survivingDayIds = existingDayIds.filter((id) => incomingExistingDayIds.has(id))
  let existingItemIds: string[] = []
  if (survivingDayIds.length > 0) {
    const { data: existingItems, error: existingItemsError } = await supabase
      .from('itinerary_items')
      .select('id')
      .in('day_id', survivingDayIds)

    if (existingItemsError) throw existingItemsError
    existingItemIds = (existingItems ?? []).map((item) => item.id)
  }

  const existingItemIdSet = new Set(existingItemIds)
  const incomingExistingItemIds = new Set(
    normalizedDays.flatMap((d) =>
      d.items.map((item) => item.id).filter((id) => isValidUuid(id) && existingItemIdSet.has(id))
    )
  )

  const removedItemIds = existingItemIds.filter((id) => !incomingExistingItemIds.has(id))
  if (removedItemIds.length > 0) {
    const { error: deleteItemsError } = await supabase
      .from('itinerary_items')
      .delete()
      .in('id', removedItemIds)

    if (deleteItemsError) throw deleteItemsError
  }

  // 2. Shift surviving days temporarily if their day_number changed to avoid UNIQUE(itinerary_id, day_number) collisions
  const existingDayMap = new Map((existingDays ?? []).map((d) => [d.id, d.day_number]))
  const daysNeedingNumberChange = normalizedDays.filter(
    (d) =>
      isValidUuid(d.id) &&
      existingDayMap.has(d.id) &&
      existingDayMap.get(d.id) !== d.day_number
  )

  for (let i = 0; i < daysNeedingNumberChange.length; i++) {
    const day = daysNeedingNumberChange[i]
    const { error: shiftError } = await supabase
      .from('itinerary_days')
      .update({ day_number: 10000 + i + 1 })
      .eq('id', day.id)

    if (shiftError) throw shiftError
  }

  // 3. Update existing days or insert new days, keeping a client-id -> DB-uuid map
  const dayIdMap = new Map<string, string>()

  for (const day of normalizedDays) {
    const routeLineWkt = day.route_line ? toPostGISLineStringWKT(day.route_line) : null

    if (isValidUuid(day.id) && existingDayIdSet.has(day.id)) {
      const { error: updateDayError } = await supabase
        .from('itinerary_days')
        .update({
          day_number: day.day_number,
          title: day.title || `Hari ke-${day.day_number}`,
          date: day.date || null,
          route_line: routeLineWkt,
        })
        .eq('id', day.id)

      if (updateDayError) throw updateDayError
      dayIdMap.set(day.id, day.id)
    } else {
      const { data: insertedDay, error: insertDayError } = await supabase
        .from('itinerary_days')
        .insert({
          itinerary_id: realItinId,
          day_number: day.day_number,
          title: day.title || `Hari ke-${day.day_number}`,
          date: day.date || null,
          route_line: routeLineWkt,
        })
        .select('id')
        .single()

      if (insertDayError) throw insertDayError
      dayIdMap.set(day.id, insertedDay.id)
    }
  }

  // 4. Targeted update for existing items & batch insert for newly added items
  const newItemsToInsert: Database['public']['Tables']['itinerary_items']['Insert'][] = []

  for (const day of normalizedDays) {
    const realDayId = dayIdMap.get(day.id)
    if (!realDayId) continue

    for (const item of day.items) {
      const normalizedItem = {
        day_id: realDayId,
        position: Number(item.position),
        poi_id: isValidUuid(item.poi_id) ? item.poi_id : null,
        poi_snapshot: (item.poi_snapshot ?? null) as Json | null,
        title: item.title,
        category: item.category ?? 'destination',
        description: item.description ? item.description : null,
        duration_minutes: item.duration_minutes ?? 60,
        start_time: item.start_time && item.start_time.trim() !== '' ? item.start_time : null,
        transit_to_next: (item.transit_to_next ?? null) as Json | null,
      }

      if (isValidUuid(item.id) && existingItemIdSet.has(item.id)) {
        const { error: updateItemError } = await supabase
          .from('itinerary_items')
          .update(normalizedItem)
          .eq('id', item.id)

        if (updateItemError) throw updateItemError
      } else {
        newItemsToInsert.push(normalizedItem)
      }
    }
  }

  if (newItemsToInsert.length > 0) {
    const { error: insertItemsError } = await supabase
      .from('itinerary_items')
      .insert(newItemsToInsert)

    if (insertItemsError) throw insertItemsError
  }

  const fullItinerary = await fetchItineraryById(realItinId)
  if (!fullItinerary) {
    throw new Error('Gagal memuat itinerary tersimpan.')
  }

  return fullItinerary
}
