import { supabase } from '../supabase'
import type { Database, Json } from '@/types/database'
import {
  toPostGISLineStringGeoJSON,
  toPostGISLineStringWKT,
  toPostGISPointWKT,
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
      is_active: true,
    })
    .select('*')
    .single()

  if (error) throw error
  return mapListingRow(data)
}

export async function fetchTransportRoutes(): Promise<TransportRoute[]> {
  const { data, error } = await supabase
    .from('transport_routes')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []).map(mapTransportRouteRow)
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

  const { data, error } = await supabase
    .from('transport_routes')
    .insert({
      submitted_by: user.id,
      route_name: routeName,
      transport_type: payload.transport_type || 'bus',
      city: payload.city || 'Yogyakarta',
      description: payload.description || null,
      route_line: payload.route_line ? toPostGISLineStringWKT(payload.route_line) : null,
      stops: (payload.stops ?? []) as unknown as Json,
      fare_from: Number.isFinite(fareFrom) ? fareFrom : null,
      fare_to: Number.isFinite(fareTo) ? fareTo : null,
      operating_hours: (payload.operating_hours ?? null) as Json | null,
      frequency_minutes: Number.isFinite(frequencyMinutes) ? frequencyMinutes : null,
      is_active: true,
    })
    .select('*')
    .single()

  if (error) throw error
  return mapTransportRouteRow(data)
}
