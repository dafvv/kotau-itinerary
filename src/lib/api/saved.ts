import { supabase } from '../supabase'
import type { Database } from '@/types/database'
import type { PostGISPoint } from '@/types/geo'
import type { Listing, ListingType, OperatingHours, PriceRange, SavedListing } from '@/types/listing'
import type { POICategory, POIMarker } from '@/types/poi'

type POIRow = Database['public']['Tables']['pois']['Row']
type ListingRow = Database['public']['Tables']['listings']['Row']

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

const VALID_LISTING_TYPES: ReadonlySet<string> = new Set<ListingType>([
  'accommodation',
  'culinary',
  'rental',
  'guide',
  'activity',
  'shopping',
])

const VALID_PRICE_RANGES: ReadonlySet<string> = new Set<PriceRange>(['budget', 'mid', 'upscale'])

function mapPOIMarker(
  row: Pick<
    POIRow,
    'id' | 'name' | 'category' | 'location' | 'rating' | 'cover_image_url' | 'address' | 'city' | 'entrance_fee'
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
    address: row.address,
    city: row.city,
    entrance_fee: row.entrance_fee,
  }
}

function mapListingRow(row: ListingRow): Listing {
  const type: ListingType = VALID_LISTING_TYPES.has(row.type)
    ? (row.type as ListingType)
    : 'activity'
  const priceRange: PriceRange | null =
    row.price_range && VALID_PRICE_RANGES.has(row.price_range)
      ? (row.price_range as PriceRange)
      : null

  return {
    id: row.id,
    owner_id: row.owner_id,
    poi_id: row.poi_id,
    name: row.name,
    type,
    description: row.description,
    address: row.address,
    city: row.city,
    location: row.location as PostGISPoint,
    cover_image_url: row.cover_image_url,
    images: row.images ?? [],
    price_range: priceRange,
    price_from: row.price_from,
    price_unit: row.price_unit,
    contact_phone: row.contact_phone,
    contact_whatsapp: row.contact_whatsapp,
    contact_email: row.contact_email,
    contact_instagram: row.contact_instagram,
    operating_hours: (row.operating_hours ?? null) as OperatingHours | null,
    amenities: row.amenities ?? [],
    is_active: row.is_active,
    is_verified: row.is_verified,
    save_count: row.save_count,
    metadata:
      row.metadata && typeof row.metadata === 'object' && !Array.isArray(row.metadata)
        ? (row.metadata as Record<string, unknown>)
        : {},
    created_at: row.created_at,
    updated_at: row.updated_at,
  }
}

export async function fetchSavedPOIs(): Promise<POIMarker[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return []

  const { data, error } = await supabase
    .from('saved_pois')
    .select(
      'poi_id, saved_at, poi:pois!saved_pois_poi_id_fkey(id, name, category, location, rating, cover_image_url, address, city, entrance_fee)'
    )
    .eq('user_id', user.id)
    .order('saved_at', { ascending: false })

  if (error) throw error

  const results: POIMarker[] = []
  for (const row of data ?? []) {
    if (row.poi) {
      results.push(mapPOIMarker(row.poi))
    }
  }
  return results
}

export async function checkIsPOISaved(poiId: string): Promise<boolean> {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return false

  const { data, error } = await supabase
    .from('saved_pois')
    .select('id')
    .eq('user_id', user.id)
    .eq('poi_id', poiId)
    .maybeSingle()

  if (error) throw error
  return data !== null
}

export async function toggleSavePOI(poiId: string): Promise<boolean> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk menyimpan destinasi.')
  }

  const { data: existing, error: lookupError } = await supabase
    .from('saved_pois')
    .select('id')
    .eq('user_id', user.id)
    .eq('poi_id', poiId)
    .maybeSingle()

  if (lookupError) throw lookupError

  if (existing) {
    const { error: deleteError } = await supabase
      .from('saved_pois')
      .delete()
      .eq('id', existing.id)
      .eq('user_id', user.id)

    if (deleteError) throw deleteError
    return false
  }

  const { error: insertError } = await supabase.from('saved_pois').insert({
    user_id: user.id,
    poi_id: poiId,
  })

  if (insertError) throw insertError
  return true
}

export async function fetchSavedListings(): Promise<SavedListing[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return []

  const { data, error } = await supabase
    .from('saved_listings')
    .select('id, user_id, listing_id, notes, saved_at, listing:listings!saved_listings_listing_id_fkey(*)')
    .eq('user_id', user.id)
    .order('saved_at', { ascending: false })

  if (error) throw error

  return (data ?? []).map((row) => ({
    id: row.id,
    user_id: row.user_id,
    listing_id: row.listing_id,
    notes: row.notes,
    saved_at: row.saved_at,
    listing: row.listing ? mapListingRow(row.listing) : undefined,
  }))
}

export async function checkIsListingSaved(listingId: string): Promise<boolean> {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return false

  const { data, error } = await supabase
    .from('saved_listings')
    .select('id')
    .eq('user_id', user.id)
    .eq('listing_id', listingId)
    .maybeSingle()

  if (error) throw error
  return data !== null
}

export async function toggleSaveListing(listingId: string): Promise<boolean> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk menyimpan listing.')
  }

  const { data: existing, error: lookupError } = await supabase
    .from('saved_listings')
    .select('id')
    .eq('user_id', user.id)
    .eq('listing_id', listingId)
    .maybeSingle()

  if (lookupError) throw lookupError

  if (existing) {
    const { error: deleteError } = await supabase
      .from('saved_listings')
      .delete()
      .eq('id', existing.id)
      .eq('user_id', user.id)

    if (deleteError) throw deleteError
    return false
  }

  const { error: insertError } = await supabase.from('saved_listings').insert({
    user_id: user.id,
    listing_id: listingId,
  })

  if (insertError) throw insertError
  return true
}
