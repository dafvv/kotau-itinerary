import { supabase } from '../supabase'
import type { Database, Json } from '@/types/database'
import {
  parsePostGISPoint,
  toPostGISLineStringGeoJSON,
  toPostGISLineStringWKT,
  toPostGISPointWKT,
  type LatLng,
  type PostGISLineString,
  type PostGISPoint,
} from '@/types/geo'
import type {
  CreateListingPayload,
  Listing,
  ListingType,
  OperatingHours,
  PriceRange,
  TransportRoute,
  TransportStop,
  UpdateListingPayload,
  UpdateTransportRoutePayload,
} from '@/types/listing'

type ListingRow = Database['public']['Tables']['listings']['Row']
type TransportRouteRow = Database['public']['Tables']['transport_routes']['Row']

const VALID_LISTING_TYPES: ReadonlySet<string> = new Set<ListingType>([
  'accommodation',
  'culinary',
  'rental',
  'guide',
  'activity',
  'shopping',
])

const VALID_PRICE_RANGES: ReadonlySet<string> = new Set<PriceRange>(['budget', 'mid', 'upscale'])

const VALID_TRANSPORT_TYPES: ReadonlySet<string> = new Set<TransportRoute['transport_type']>([
  'angkot',
  'bus',
  'train',
  'ferry',
  'other',
])

export interface CreateTransportRoutePayload {
  route_name?: string
  name?: string
  transport_type?: TransportRoute['transport_type']
  city?: string
  description?: string | null
  route_line?: PostGISLineString | null
  stops?: TransportStop[]
  fare_from?: number | string | null
  fare_to?: number | string | null
  operating_hours?: OperatingHours | null
  frequency_minutes?: number | string | null
  is_active?: boolean
  is_verified?: boolean
}

export type NearbyListing = Listing & { distanceKm: number }

function calculateDistanceKm(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const earthRadiusKm = 6371
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const sinLat = Math.sin(dLat / 2)
  const sinLng = Math.sin(dLng / 2)
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng
  return 2 * earthRadiusKm * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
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

function mapTransportRouteRow(row: TransportRouteRow): TransportRoute {
  const transportType: TransportRoute['transport_type'] = VALID_TRANSPORT_TYPES.has(
    row.transport_type
  )
    ? (row.transport_type as TransportRoute['transport_type'])
    : 'other'

  return {
    id: row.id,
    submitted_by: row.submitted_by ?? '',
    route_name: row.route_name,
    transport_type: transportType,
    city: row.city,
    description: row.description,
    route_line: toPostGISLineStringGeoJSON(row.route_line),
    stops: Array.isArray(row.stops) ? (row.stops as unknown as TransportStop[]) : [],
    fare_from: row.fare_from,
    fare_to: row.fare_to,
    operating_hours: (row.operating_hours ?? null) as OperatingHours | null,
    frequency_minutes: row.frequency_minutes,
    is_active: row.is_active,
    is_verified: row.is_verified,
    last_edited_at: row.last_edited_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
  }
}

export async function fetchListings(): Promise<Listing[]> {
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []).map(mapListingRow)
}

export async function fetchListingById(id: string): Promise<Listing | null> {
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  return data ? mapListingRow(data) : null
}

export async function fetchMyListings(): Promise<Listing[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return []

  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('owner_id', user.id)
    .order('updated_at', { ascending: false })

  if (error) throw error
  return (data ?? []).map(mapListingRow)
}

export async function fetchAllListingsForModeration(): Promise<Listing[]> {
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .order('is_verified', { ascending: true })
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []).map(mapListingRow)
}

export async function fetchVerifiedListingsNearPOI(
  poi: { id: string; city?: string; location: PostGISPoint },
  options?: { limit?: number; radiusKm?: number }
): Promise<NearbyListing[]> {
  const limit = options?.limit ?? 5
  const radiusKm = options?.radiusKm ?? 15

  let query = supabase
    .from('listings')
    .select('*')
    .eq('is_active', true)
    .eq('is_verified', true)
    .order('save_count', { ascending: false })

  if (poi.city?.trim()) {
    query = query.ilike('city', poi.city.trim())
  }

  const { data, error } = await query
  if (error) throw error

  const poiLatLng = parsePostGISPoint(poi.location)

  return (data ?? [])
    .map(mapListingRow)
    .map((listing) => ({
      ...listing,
      distanceKm: calculateDistanceKm(poiLatLng, parsePostGISPoint(listing.location)),
    }))
    .filter((listing) => listing.poi_id === poi.id || listing.distanceKm <= radiusKm)
    .sort((a, b) => {
      const aLinked = a.poi_id === poi.id ? 0 : 1
      const bLinked = b.poi_id === poi.id ? 0 : 1
      if (aLinked !== bLinked) return aLinked - bLinked
      return a.distanceKm - b.distanceKm
    })
    .slice(0, limit)
}

export async function createListing(payload: CreateListingPayload): Promise<Listing> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk membuat listing.')
  }

  const { data, error } = await supabase
    .from('listings')
    .insert({
      owner_id: user.id,
      poi_id: payload.poi_id ?? null,
      name: payload.name,
      type: payload.type,
      description: payload.description || null,
      address: payload.address,
      city: payload.city,
      location: toPostGISPointWKT(payload.location),
      cover_image_url: payload.cover_image_url || null,
      images: payload.images ?? [],
      price_range: payload.price_range || null,
      price_from: payload.price_from ?? null,
      price_unit: payload.price_unit || null,
      contact_phone: payload.contact_phone || null,
      contact_whatsapp: payload.contact_whatsapp || null,
      contact_email: payload.contact_email || null,
      contact_instagram: payload.contact_instagram || null,
      operating_hours: (payload.operating_hours ?? null) as Json | null,
      amenities: payload.amenities ?? [],
      is_active: payload.is_active ?? true,
      metadata: (payload.metadata ?? {}) as Json,
    })
    .select('*')
    .single()

  if (error) throw error
  return mapListingRow(data)
}

export async function updateListing(
  id: string,
  payload: UpdateListingPayload
): Promise<Listing> {
  const updates: Database['public']['Tables']['listings']['Update'] = {}

  if (payload.poi_id !== undefined) updates.poi_id = payload.poi_id
  if (payload.name !== undefined) updates.name = payload.name
  if (payload.type !== undefined) updates.type = payload.type
  if (payload.description !== undefined) updates.description = payload.description || null
  if (payload.address !== undefined) updates.address = payload.address
  if (payload.city !== undefined) updates.city = payload.city
  if (payload.location !== undefined) updates.location = toPostGISPointWKT(payload.location)
  if (payload.cover_image_url !== undefined) updates.cover_image_url = payload.cover_image_url || null
  if (payload.images !== undefined) updates.images = payload.images
  if (payload.price_range !== undefined) updates.price_range = payload.price_range
  if (payload.price_from !== undefined) updates.price_from = payload.price_from
  if (payload.price_unit !== undefined) updates.price_unit = payload.price_unit || null
  if (payload.contact_phone !== undefined) updates.contact_phone = payload.contact_phone || null
  if (payload.contact_whatsapp !== undefined) {
    updates.contact_whatsapp = payload.contact_whatsapp || null
  }
  if (payload.contact_email !== undefined) updates.contact_email = payload.contact_email || null
  if (payload.contact_instagram !== undefined) {
    updates.contact_instagram = payload.contact_instagram || null
  }
  if (payload.operating_hours !== undefined) {
    updates.operating_hours = (payload.operating_hours ?? null) as Json | null
  }
  if (payload.amenities !== undefined) updates.amenities = payload.amenities
  if (payload.is_active !== undefined) updates.is_active = payload.is_active
  if (payload.metadata !== undefined) updates.metadata = payload.metadata as Json

  const { data, error } = await supabase
    .from('listings')
    .update(updates)
    .eq('id', id)
    .select('*')
    .single()

  if (error) throw error
  return mapListingRow(data)
}

export async function toggleListingActive(id: string, isActive: boolean): Promise<Listing> {
  return updateListing(id, { is_active: isActive })
}

export async function setListingVerified(id: string, isVerified: boolean): Promise<Listing> {
  const { data, error } = await supabase
    .from('listings')
    .update({ is_verified: isVerified })
    .eq('id', id)
    .select('*')
    .single()

  if (error) throw error
  return mapListingRow(data)
}

export async function deleteListing(id: string): Promise<void> {
  const { error } = await supabase.from('listings').delete().eq('id', id)
  if (error) throw error
}

export async function fetchFilteredTransportRoutes(filters?: {
  city?: string
  includeInactive?: boolean
}): Promise<TransportRoute[]> {
  let query = supabase
    .from('transport_routes')
    .select('*')
    .order('created_at', { ascending: false })

  if (!filters?.includeInactive) {
    query = query.eq('is_active', true)
  }

  if (filters?.city?.trim()) {
    query = query.ilike('city', filters.city.trim())
  }

  const { data, error } = await query
  if (error) throw error
  return (data ?? []).map(mapTransportRouteRow)
}

export async function fetchTransportRoutes(): Promise<TransportRoute[]> {
  return fetchFilteredTransportRoutes()
}

function buildRouteLineWKT(
  routeLine: PostGISLineString | null | undefined,
  stops: TransportStop[] | undefined
): string | null {
  if (routeLine && routeLine.coordinates.length >= 2) {
    return toPostGISLineStringWKT(routeLine)
  }
  if (stops && stops.length >= 2) {
    return toPostGISLineStringWKT(stops.map((stop) => parsePostGISPoint(stop.location)))
  }
  return null
}

export async function createTransportRoute(
  payload: CreateTransportRoutePayload
): Promise<TransportRoute> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk menambahkan rute transportasi.')
  }

  const routeName = (payload.route_name ?? payload.name ?? '').trim()
  if (!routeName) {
    throw new Error('Nama rute transportasi wajib diisi.')
  }

  const fareFrom =
    payload.fare_from !== undefined && payload.fare_from !== null && payload.fare_from !== ''
      ? Number(payload.fare_from)
      : null
  const fareTo =
    payload.fare_to !== undefined && payload.fare_to !== null && payload.fare_to !== ''
      ? Number(payload.fare_to)
      : null
  const frequencyMinutes =
    payload.frequency_minutes !== undefined &&
    payload.frequency_minutes !== null &&
    payload.frequency_minutes !== ''
      ? Number(payload.frequency_minutes)
      : null

  const stops = payload.stops ?? []
  const routeLineWKT = buildRouteLineWKT(payload.route_line, stops)

  const insertPayload: Database['public']['Tables']['transport_routes']['Insert'] = {
    submitted_by: user.id,
    route_name: routeName,
    transport_type: payload.transport_type || 'bus',
    city: payload.city || 'Yogyakarta',
    description: payload.description || null,
    route_line: routeLineWKT,
    stops: stops as unknown as Json,
    fare_from: Number.isFinite(fareFrom) ? fareFrom : null,
    fare_to: Number.isFinite(fareTo) ? fareTo : null,
    operating_hours: (payload.operating_hours ?? null) as Json | null,
    frequency_minutes: Number.isFinite(frequencyMinutes) ? frequencyMinutes : null,
    is_active: payload.is_active ?? true,
  }

  if (payload.is_verified === true) {
    insertPayload.is_verified = true
  }

  const { data, error } = await supabase
    .from('transport_routes')
    .insert(insertPayload)
    .select('*')
    .single()

  if (error) throw error
  return mapTransportRouteRow(data)
}

export async function updateTransportRoute(
  id: string,
  payload: UpdateTransportRoutePayload
): Promise<TransportRoute> {
  const updates: Database['public']['Tables']['transport_routes']['Update'] = {
    last_edited_at: new Date().toISOString(),
  }

  if (payload.route_name !== undefined) updates.route_name = payload.route_name.trim()
  if (payload.transport_type !== undefined) updates.transport_type = payload.transport_type
  if (payload.city !== undefined) updates.city = payload.city.trim()
  if (payload.description !== undefined) updates.description = payload.description || null
  if (payload.stops !== undefined) {
    updates.stops = payload.stops as unknown as Json
    updates.route_line = buildRouteLineWKT(payload.route_line, payload.stops)
  } else if (payload.route_line !== undefined) {
    updates.route_line = payload.route_line ? toPostGISLineStringWKT(payload.route_line) : null
  }
  if (payload.fare_from !== undefined) updates.fare_from = payload.fare_from
  if (payload.fare_to !== undefined) updates.fare_to = payload.fare_to
  if (payload.operating_hours !== undefined) {
    updates.operating_hours = (payload.operating_hours ?? null) as Json | null
  }
  if (payload.frequency_minutes !== undefined) {
    updates.frequency_minutes = payload.frequency_minutes
  }
  if (payload.is_active !== undefined) updates.is_active = payload.is_active
  if (payload.is_verified !== undefined) updates.is_verified = payload.is_verified

  const { data, error } = await supabase
    .from('transport_routes')
    .update(updates)
    .eq('id', id)
    .select('*')
    .single()

  if (error) throw error
  return mapTransportRouteRow(data)
}

export async function deleteTransportRoute(id: string): Promise<void> {
  const { error } = await supabase.from('transport_routes').delete().eq('id', id)
  if (error) throw error
}
