import { supabase } from '../supabase'
import type { POIMarker, POICategory } from '@/types/poi'

export async function fetchPOIs(
  searchQuery?: string,
  category?: POICategory | null
): Promise<POIMarker[]> {
  let query = supabase
    .from('pois')
    .select('id, name, category, location, rating, cover_image_url, address, city, entrance_fee')

  if (searchQuery) {
    query = query.ilike('name', `%${searchQuery}%`)
  }
  if (category) {
    query = query.eq('category', category)
  }

  const { data, error } = await query
  if (error) {
    console.error('[KotaU POI API] Supabase fetch failed:', error)
    return []
  }

  return (data ?? []) as POIMarker[]
}

export async function fetchPOIById(id: string): Promise<POIMarker | null> {
  const { data, error } = await supabase
    .from('pois')
    .select('id, name, category, location, rating, cover_image_url, description, address, city, entrance_fee')
    .eq('id', id)
    .maybeSingle()

  if (error) {
    console.error('[KotaU POI API] Supabase fetchPOIById failed:', error)
    return null
  }

  return data as POIMarker | null
}

export async function addCustomPOI(payload: {
  name: string
  category: POICategory
  city: string
  address?: string
  entrance_fee?: number | null
  location: { type: 'Point'; coordinates: [number, number] }
  cover_image_url?: string | null
  description?: string
}): Promise<POIMarker> {
  const { data: userData } = await supabase.auth.getUser()
  const createdBy = userData?.user?.id || null

  const { data, error } = await supabase
    .from('pois')
    .insert({
      name: payload.name,
      category: payload.category,
      city: payload.city,
      address: payload.address || null,
      entrance_fee: payload.category === 'destination' ? (payload.entrance_fee ?? 0) : null,
      location: `POINT(${payload.location.coordinates[0]} ${payload.location.coordinates[1]})`,
      cover_image_url: payload.cover_image_url || null,
      description: payload.description || null,
      created_by: createdBy,
    })
    .select('id, name, category, location, rating, cover_image_url, address, city, entrance_fee')
    .single()

  if (error) {
    console.error('[KotaU POI API] Error inserting POI:', error)
    throw error
  }

  return data as POIMarker
}
