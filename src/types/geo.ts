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

export interface PostGISLineString {
  type: 'LineString'
  coordinates: Array<[longitude: number, latitude: number]>
}

export interface PostGISPolygon {
  type: 'Polygon'
  coordinates: Array<Array<[longitude: number, latitude: number]>>
}

function parseEWKBHex(hex: string): LatLng | null {
  try {
    const cleanHex = hex.trim()
    if (cleanHex.length < 42) return null

    const isLittleEndian = cleanHex.startsWith('01')
    const hasSRID = cleanHex.substring(2, 10).toLowerCase().includes('20')
    const offset = hasSRID ? 18 : 10

    const lngHex = cleanHex.substring(offset, offset + 16)
    const latHex = cleanHex.substring(offset + 16, offset + 32)

    if (lngHex.length === 16 && latHex.length === 16) {
      const buffer = new ArrayBuffer(8)
      const bytes = new Uint8Array(buffer)
      const view = new DataView(buffer)

      for (let i = 0; i < 8; i++) {
        bytes[i] = parseInt(lngHex.substring(i * 2, i * 2 + 2), 16)
      }
      const lng = view.getFloat64(0, isLittleEndian)

      for (let i = 0; i < 8; i++) {
        bytes[i] = parseInt(latHex.substring(i * 2, i * 2 + 2), 16)
      }
      const lat = view.getFloat64(0, isLittleEndian)

      if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        return { lat, lng }
      }
    }
  } catch {
    // fallback
  }
  return null
}

export function parsePostGISPoint(point: any): LatLng {
  if (!point) {
    return { lat: -7.792784, lng: 110.365839 }
  }

  // 1. GeoJSON: { type: 'Point', coordinates: [lng, lat] }
  if (point.coordinates && Array.isArray(point.coordinates) && point.coordinates.length >= 2) {
    const lng = Number(point.coordinates[0])
    const lat = Number(point.coordinates[1])
    if (!isNaN(lat) && !isNaN(lng)) return { lat, lng }
  }

  // 2. Already LatLng: { lat, lng }
  if (typeof point.lat === 'number' && typeof point.lng === 'number') {
    return { lat: point.lat, lng: point.lng }
  }

  // 3. Array: [lng, lat]
  if (Array.isArray(point) && point.length >= 2) {
    const lng = Number(point[0])
    const lat = Number(point[1])
    if (!isNaN(lat) && !isNaN(lng)) return { lat, lng }
  }

  // 4. String: WKT or EWKB Hex
  if (typeof point === 'string') {
    const wktMatch = point.match(/POINT\s*\(\s*([-\d.]+)\s+([-\d.]+)\s*\)/i)
    if (wktMatch) {
      const lng = parseFloat(wktMatch[1])
      const lat = parseFloat(wktMatch[2])
      if (!isNaN(lat) && !isNaN(lng)) return { lat, lng }
    }

    const ewkbPoint = parseEWKBHex(point)
    if (ewkbPoint) return ewkbPoint
  }

  return { lat: -7.792784, lng: 110.365839 }
}

export function parsePostGISPointSafe(
  point: any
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
