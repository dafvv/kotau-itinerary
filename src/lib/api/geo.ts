import { supabase } from '../supabase'
import type { Database, Json } from '@/types/database'
import {
  toPostGISLineStringWKT,
  toPostGISPoint,
  toPostGISPointWKT,
  type LatLng,
  type PostGISLineString,
  type PostGISPoint,
} from '@/types/geo'
import type { POICategory, POIMarker } from '@/types/poi'

type POIRow = Database['public']['Tables']['pois']['Row']

export interface PhotonPOICandidate {
  osm_id: string
  name: string
  category: POICategory
  city: string
  address: string | null
  location: PostGISPoint
  latLng: LatLng
  metadata: Record<string, unknown>
}

export interface OSRMRouteResult {
  distanceMeters: number
  durationSeconds: number
  lineString: PostGISLineString
  coordinates: LatLng[]
}

interface PhotonFeatureProperties {
  osm_id?: number | string
  osm_type?: string
  osm_key?: string
  osm_value?: string
  name?: string
  city?: string
  county?: string
  state?: string
  street?: string
  housenumber?: string
  postcode?: string
  country?: string
}

interface PhotonFeature {
  type: 'Feature'
  geometry?: {
    type?: string
    coordinates?: [number, number]
  }
  properties?: PhotonFeatureProperties
}

interface PhotonResponse {
  features?: PhotonFeature[]
}

interface OSRMResponse {
  code?: string
  routes?: Array<{
    distance?: number
    duration?: number
    geometry?: {
      type?: string
      coordinates?: Array<[number, number]>
    }
  }>
}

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

// Indonesia bounding box: west, south, east, north
const INDONESIA_BBOX = '95,-11,141,6'

function mapOsmTagsToCategory(osmKey?: string, osmValue?: string): POICategory {
  const key = (osmKey ?? '').toLowerCase()
  const value = (osmValue ?? '').toLowerCase()

  if (
    key === 'tourism' &&
    ['hotel', 'hostel', 'guest_house', 'motel', 'resort', 'villa', 'chalet'].includes(value)
  ) {
    return 'accommodation'
  }
  if (
    key === 'amenity' &&
    ['restaurant', 'cafe', 'fast_food', 'food_court', 'ice_cream', 'bakery', 'warung'].includes(
      value
    )
  ) {
    return 'culinary'
  }
  if (key === 'shop') {
    return 'shopping'
  }
  if (
    key === 'amenity' &&
    ['bus_station', 'ferry_terminal', 'taxi'].includes(value)
  ) {
    return 'transport'
  }
  if (key === 'railway' || key === 'aeroway' || key === 'public_transport') {
    return 'transport'
  }
  if (key === 'amenity' && ['car_rental', 'bicycle_rental'].includes(value)) {
    return 'rental'
  }
  if (key === 'leisure' || key === 'sport') {
    return 'activity'
  }
  if (key === 'tourism' || key === 'historic' || key === 'natural') {
    return 'destination'
  }
  return 'other'
}

function mapPOIRowToMarker(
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

export async function searchPhotonPOIs(
  query: string,
  options?: {
    limit?: number
    lat?: number
    lon?: number
    signal?: AbortSignal
  }
): Promise<PhotonPOICandidate[]> {
  const trimmed = query.trim()
  if (trimmed.length < 2) return []

  const params = new URLSearchParams({
    q: trimmed,
    limit: String(Math.max(1, Math.min(options?.limit ?? 8, 20))),
    bbox: INDONESIA_BBOX,
  })

  if (typeof options?.lat === 'number' && typeof options?.lon === 'number') {
    params.set('lat', String(options.lat))
    params.set('lon', String(options.lon))
  }

  const response = await fetch(`https://photon.komoot.io/api?${params.toString()}`, {
    signal: options?.signal,
  })

  if (!response.ok) {
    throw new Error(`Pencarian lokasi gagal (HTTP ${response.status}).`)
  }

  const data = (await response.json()) as PhotonResponse
  const features = data.features ?? []
  const candidates: PhotonPOICandidate[] = []

  for (const feature of features) {
    const coords = feature.geometry?.coordinates
    const props = feature.properties
    if (!coords || coords.length < 2 || !props?.name) continue

    const lng = Number(coords[0])
    const lat = Number(coords[1])
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue

    const osmType = props.osm_type ?? 'N'
    const osmNumericId = props.osm_id !== undefined ? String(props.osm_id) : `${lng},${lat}`
    const osmId = `${osmType}:${osmNumericId}`
    const city = props.city || props.county || props.state || 'Indonesia'
    const streetParts = [props.street, props.housenumber, props.city, props.state]
      .filter((part): part is string => Boolean(part && part.trim()))
      .join(', ')

    candidates.push({
      osm_id: osmId,
      name: props.name.trim(),
      category: mapOsmTagsToCategory(props.osm_key, props.osm_value),
      city,
      address: streetParts || null,
      location: toPostGISPoint({ lat, lng }),
      latLng: { lat, lng },
      metadata: {
        source: 'photon',
        osm_key: props.osm_key ?? null,
        osm_value: props.osm_value ?? null,
        country: props.country ?? null,
      },
    })
  }

  return candidates
}

export async function cachePhotonPOI(candidate: PhotonPOICandidate): Promise<POIMarker> {
  const selectCols =
    'id, name, category, location, rating, cover_image_url, description, address, city, entrance_fee'

  const { data: existing, error: lookupError } = await supabase
    .from('pois')
    .select(selectCols)
    .eq('osm_id', candidate.osm_id)
    .maybeSingle()

  if (lookupError) throw lookupError
  if (existing) return mapPOIRowToMarker(existing)

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk menyimpan tempat ini.')
  }

  const { data: inserted, error: insertError } = await supabase
    .from('pois')
    .insert({
      name: candidate.name,
      category: candidate.category,
      city: candidate.city,
      address: candidate.address,
      location: toPostGISPointWKT(candidate.location),
      osm_id: candidate.osm_id,
      created_by: user.id,
      is_verified: false,
      metadata: candidate.metadata as Json,
    })
    .select(selectCols)
    .single()

  if (insertError) {
    // Handle concurrent insert race on unique osm_id
    if (insertError.code === '23505') {
      const { data: raced, error: refetchError } = await supabase
        .from('pois')
        .select(selectCols)
        .eq('osm_id', candidate.osm_id)
        .single()

      if (refetchError) throw refetchError
      return mapPOIRowToMarker(raced)
    }
    throw insertError
  }

  return mapPOIRowToMarker(inserted)
}

export async function fetchOSRMRoute(
  waypoints: readonly LatLng[],
  options?: {
    profile?: 'driving' | 'foot' | 'bike'
    signal?: AbortSignal
  }
): Promise<OSRMRouteResult | null> {
  if (waypoints.length < 2) return null

  const profile = options?.profile ?? 'driving'
  const coordsParam = waypoints.map((pt) => `${pt.lng},${pt.lat}`).join(';')
  const url = `https://router.project-osrm.org/route/v1/${profile}/${coordsParam}?overview=full&geometries=geojson`

  const response = await fetch(url, { signal: options?.signal })
  if (!response.ok) {
    throw new Error(`Perhitungan rute gagal (HTTP ${response.status}).`)
  }

  const data = (await response.json()) as OSRMResponse
  const route = data.routes?.[0]
  const rawCoords = route?.geometry?.coordinates

  if (!route || !rawCoords || rawCoords.length < 2) {
    return null
  }

  const coordinates: LatLng[] = rawCoords.map(([lng, lat]) => ({ lat, lng }))
  const lineString: PostGISLineString = {
    type: 'LineString',
    coordinates: rawCoords,
  }

  return {
    distanceMeters: Math.round(route.distance ?? 0),
    durationSeconds: Math.round(route.duration ?? 0),
    lineString,
    coordinates,
  }
}

export async function cacheDayRouteLine(
  dayId: string,
  waypoints: readonly LatLng[],
  options?: {
    profile?: 'driving' | 'foot' | 'bike'
    signal?: AbortSignal
  }
): Promise<OSRMRouteResult | null> {
  const result = await fetchOSRMRoute(waypoints, options)
  if (!result) return null

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk menyimpan rute perjalanan.')
  }

  const { error } = await supabase
    .from('itinerary_days')
    .update({
      route_line: toPostGISLineStringWKT(result.lineString),
    })
    .eq('id', dayId)

  if (error) throw error
  return result
}
