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

const POI_SELECT_COLUMNS =
  'id, name, category, location, rating, cover_image_url, description, address, city, entrance_fee, is_verified, created_by'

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
    | 'is_verified'
    | 'created_by'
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
    is_verified: row.is_verified,
    created_by: row.created_by,
  }
}

export async function fetchPOIs(
  searchQuery?: string,
  category?: POICategory | null
): Promise<POIMarker[]> {
  let query = supabase.from('pois').select(POI_SELECT_COLUMNS)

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

export async function fetchPOIsForModeration(): Promise<POIMarker[]> {
  const { data, error } = await supabase
    .from('pois')
    .select(POI_SELECT_COLUMNS)
    .order('is_verified', { ascending: true })
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []).map(mapPOIRow)
}

export async function fetchPOIById(id: string): Promise<POIMarker | null> {
  const { data, error } = await supabase
    .from('pois')
    .select(POI_SELECT_COLUMNS)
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
  is_verified?: boolean
}): Promise<POIMarker> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk menambahkan tempat.')
  }

  const insertPayload: Database['public']['Tables']['pois']['Insert'] = {
    name: payload.name.trim(),
    category: payload.category,
    city: payload.city.trim(),
    address: payload.address || null,
    entrance_fee: payload.category === 'destination' ? (payload.entrance_fee ?? 0) : null,
    location: toPostGISPointWKT(payload.location),
    cover_image_url: payload.cover_image_url || null,
    description: payload.description || null,
    created_by: user.id,
  }

  if (payload.is_verified === true) {
    insertPayload.is_verified = true
  }

  const { data, error } = await supabase
    .from('pois')
    .insert(insertPayload)
    .select(POI_SELECT_COLUMNS)
    .single()

  if (error) throw error
  return mapPOIRow(data)
}

export async function updatePOI(
  id: string,
  payload: {
    name?: string
    category?: POICategory
    city?: string
    address?: string | null
    entrance_fee?: number | null
    location?: { type: 'Point'; coordinates: [number, number] }
    cover_image_url?: string | null
    description?: string | null
    is_verified?: boolean
  }
): Promise<POIMarker> {
  const updates: Database['public']['Tables']['pois']['Update'] = {}

  if (payload.name !== undefined) updates.name = payload.name.trim()
  if (payload.category !== undefined) updates.category = payload.category
  if (payload.city !== undefined) updates.city = payload.city.trim()
  if (payload.address !== undefined) updates.address = payload.address || null
  if (payload.entrance_fee !== undefined) updates.entrance_fee = payload.entrance_fee
  if (payload.location !== undefined) updates.location = toPostGISPointWKT(payload.location)
  if (payload.cover_image_url !== undefined) updates.cover_image_url = payload.cover_image_url || null
  if (payload.description !== undefined) updates.description = payload.description || null
  if (payload.is_verified !== undefined) updates.is_verified = payload.is_verified

  const { data, error } = await supabase
    .from('pois')
    .update(updates)
    .eq('id', id)
    .select(POI_SELECT_COLUMNS)
    .single()

  if (error) throw error
  return mapPOIRow(data)
}

export async function setPOIVerified(id: string, isVerified: boolean): Promise<POIMarker> {
  return updatePOI(id, { is_verified: isVerified })
}

export async function deletePOI(id: string): Promise<void> {
  const { error } = await supabase.from('pois').delete().eq('id', id)
  if (error) throw error
}
