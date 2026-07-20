import { supabase } from '../supabase'
import type { Itinerary, CreateItineraryPayload } from '@/types/itinerary'

export async function fetchItineraries(): Promise<Itinerary[]> {
  try {
    const { data: userData } = await supabase.auth.getUser()
    if (!userData?.user) return []

    const { data, error } = await supabase
      .from('itineraries')
      .select('*, days:itinerary_days(*, items:itinerary_items(*))')
      .eq('creator_id', userData.user.id)

    if (error) throw error
    if (data) return data as Itinerary[]
  } catch (err) {
    console.warn('[KotaU Itinerary API] Supabase fetch failed:', err)
  }

  return []
}

export async function fetchItineraryById(id: string): Promise<Itinerary | null> {
  try {
    const { data, error } = await supabase
      .from('itineraries')
      .select('*, days:itinerary_days(*, items:itinerary_items(*))')
      .eq('id', id)
      .maybeSingle()

    if (error) throw error
    if (data) return data as Itinerary
  } catch (err) {
    console.warn('[KotaU Itinerary API] Supabase fetchItineraryById failed:', err)
  }

  return null
}

export async function createItinerary(payload: CreateItineraryPayload): Promise<Itinerary> {
  const { data: userData } = await supabase.auth.getUser()
  if (!userData?.user) throw new Error('Anda harus login terlebih dahulu')

  const { data, error } = await supabase
    .from('itineraries')
    .insert({
      creator_id: userData.user.id,
      title: payload.title,
      description: payload.description || null,
      city: payload.city,
      cities: payload.cities || [payload.city],
      cover_image_url: payload.cover_image_url || null,
      visibility: payload.visibility || 'private',
      tags: payload.tags || [],
    })
    .select('*, days:itinerary_days(*, items:itinerary_items(*))')
    .single()

  if (error) {
    console.error('[KotaU Itinerary API] Error creating itinerary:', error)
    throw error
  }
  return data as Itinerary
}

export async function saveItinerary(itinerary: Itinerary): Promise<Itinerary> {
  const { data: userData } = await supabase.auth.getUser()
  if (!userData?.user) throw new Error('Anda harus login terlebih dahulu untuk menyimpan itinerary.')

  const userId = userData.user.id
  let itineraryId = itinerary.id

  const isValidUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(itineraryId)

  const itineraryPayload: any = {
    creator_id: userId,
    title: itinerary.title || 'Itinerary Saya',
    description: itinerary.description || null,
    city: itinerary.city || 'Yogyakarta',
    cities: itinerary.cities || [itinerary.city || 'Yogyakarta'],
    cover_image_url: itinerary.cover_image_url || null,
    visibility: itinerary.visibility || 'private',
    duration_days: itinerary.days.length,
    tags: itinerary.tags || [],
    updated_at: new Date().toISOString()
  }

  if (isValidUuid) {
    itineraryPayload.id = itineraryId
  }

  const { data: savedItin, error: itinError } = await supabase
    .from('itineraries')
    .upsert(itineraryPayload)
    .select('id')
    .single()

  if (itinError) {
    console.error('[KotaU Itinerary API] Error saving itinerary header:', itinError)
    throw itinError
  }

  const realItinId = savedItin.id

  // Delete existing days to rewrite current state
  await supabase.from('itinerary_days').delete().eq('itinerary_id', realItinId)

  for (const day of itinerary.days) {
    const { data: savedDay, error: dayError } = await supabase
      .from('itinerary_days')
      .insert({
        itinerary_id: realItinId,
        day_number: day.day_number,
        title: day.title || `Hari ${day.day_number}`,
        date: day.date || null
      })
      .select('id')
      .single()

    if (dayError) throw dayError

    if (day.items && day.items.length > 0) {
      const itemsPayload = day.items.map((item, idx) => ({
        day_id: savedDay.id,
        position: idx + 1,
        poi_id: item.poi_id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(item.poi_id) ? item.poi_id : null,
        poi_snapshot: item.poi_snapshot || null,
        title: item.title,
        category: item.category || 'destination',
        description: item.description || null,
        duration_minutes: item.duration_minutes || 60,
        start_time: item.start_time || null,
        transit_to_next: item.transit_to_next || null
      }))

      const { error: itemsError } = await supabase.from('itinerary_items').insert(itemsPayload)
      if (itemsError) throw itemsError
    }
  }

  const fullItinerary = await fetchItineraryById(realItinId)
  if (!fullItinerary) throw new Error('Gagal memuat itinerary tersimpan.')
  return fullItinerary
}

