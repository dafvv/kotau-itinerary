/**
 * Geographic type definitions for KotaU
 *
 * PostGIS stores geography/geometry as GeoJSON.
 * Supabase returns these as plain JS objects matching GeoJSON spec.
 * Leaflet consumes { lat, lng } — we provide parse utilities to convert.
 */

/** Raw PostGIS Point output from Supabase (GeoJSON format) */
export interface PostGISPoint {
  type: 'Point'
  /** [longitude, latitude] — note: GeoJSON is [lng, lat], NOT [lat, lng] */
  coordinates: [longitude: number, latitude: number]
  crs?: {
    type: 'name'
    properties: { name: string }
  }
}

/** Leaflet-compatible coordinate pair */
export interface LatLng {
  lat: number
  lng: number
}

/** Bounding box for map viewport control */
export interface BoundingBox {
  north: number
  south: number
  east: number
  west: number
}

/** GeoJSON LineString — used for itinerary route visualization */
export interface PostGISLineString {
  type: 'LineString'
  /** Array of [longitude, latitude] pairs */
  coordinates: Array<[longitude: number, latitude: number]>
}

/** GeoJSON Polygon — used for city/district boundaries */
export interface PostGISPolygon {
  type: 'Polygon'
  coordinates: Array<Array<[longitude: number, latitude: number]>>
}

/**
 * Converts a PostGIS Point (GeoJSON) to a Leaflet-compatible LatLng.
 * PostGIS/GeoJSON: [lng, lat] → Leaflet: { lat, lng }
 */
export function parsePostGISPoint(point: PostGISPoint): LatLng {
  const [lng, lat] = point.coordinates
  return { lat, lng }
}

/**
 * Safely parses a PostGIS point that may be null/undefined.
 * Returns null if input is falsy — useful for optional location fields.
 */
export function parsePostGISPointSafe(
  point: PostGISPoint | null | undefined
): LatLng | null {
  if (!point) return null
  return parsePostGISPoint(point)
}

/**
 * Converts a LatLng back to PostGIS Point format.
 * Used when saving user-placed map pins.
 */
export function toPostGISPoint(latLng: LatLng): PostGISPoint {
  return {
    type: 'Point',
    coordinates: [latLng.lng, latLng.lat],
  }
}

/**
 * Extracts an array of LatLng coordinates from a PostGIS LineString.
 * Used to draw itinerary routes on the map.
 */
export function parsePostGISLineString(line: PostGISLineString): LatLng[] {
  return line.coordinates.map(([lng, lat]) => ({ lat, lng }))
}
