import { supabase } from '../supabase'
import type { Database } from '@/types/database'
import { toPostGISPointWKT, type PostGISPoint } from '@/types/geo'
import type { POICategory, POIMarker } from '@/types/poi'

type POIRow = Database['public']['Tables']['pois']['Row']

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

function mapPOIRow(
  row: Pick<
    POIRow,
    | 'id'
    | 'name'
    | 'category'
    | 'location'
    | 'rating'
    | 'cover_image_url'
    | 'description'
    | 'address'
    | 'city'
    | 'entrance_fee'
  >
): POIMarker {
  const category: POICategory = VALID_POI_CATEGORIES.has(row.category)
    ? (row.category as POICategory)
    : 'other'

  return {
    id: row.id,
    name: row.name,
    category,
    location: row.location as PostGISPoint,
    rating: row.rating,
    cover_image_url: row.cover_image_url,
    description: row.description,
    address: row.address,
    city: row.city,
    entrance_fee: row.entrance_fee,
  }
}

export async function fetchPOIs(
  searchQuery?: string,
  category?: POICategory | null
): Promise<POIMarker[]> {
  let query = supabase
    .from('pois')
    .select(
      'id, name, category, location, rating, cover_image_url, description, address, city, entrance_fee'
    )

  if (searchQuery?.trim()) {
    query = query.ilike('name', `%${searchQuery.trim()}%`)
  }
  if (category) {
    query = query.eq('category', category)
  }

  const { data, error } = await query
  if (error) throw error

  return (data ?? []).map(mapPOIRow)
}

export async function fetchPOIById(id: string): Promise<POIMarker | null> {
  const { data, error } = await supabase
    .from('pois')
    .select(
      'id, name, category, location, rating, cover_image_url, description, address, city, entrance_fee'
    )
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  return data ? mapPOIRow(data) : null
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
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk menambahkan tempat.')
  }

  const { data, error } = await supabase
    .from('pois')
    .insert({
      name: payload.name.trim(),
      category: payload.category,
      city: payload.city.trim(),
      address: payload.address || null,
      entrance_fee: payload.category === 'destination' ? (payload.entrance_fee ?? 0) : null,
      location: toPostGISPointWKT(payload.location),
      cover_image_url: payload.cover_image_url || null,
      description: payload.description || null,
      created_by: user.id,
    })
    .select(
      'id, name, category, location, rating, cover_image_url, description, address, city, entrance_fee'
    )
    .single()

  if (error) throw error
  return mapPOIRow(data)
}
