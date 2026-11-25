/**
 * Geographic type definitions for KotaU
 *
 * PostGIS stores geography/geometry as GeoJSON or EWKB hex via PostgREST.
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

const DEFAULT_CENTER: LatLng = { lat: -7.792784, lng: 110.365839 }

function readFloat64FromHex(hex: string, charOffset: number, littleEndian: boolean): number | null {
  const slice = hex.substring(charOffset, charOffset + 16)
  if (slice.length !== 16) return null

  const buffer = new ArrayBuffer(8)
  const bytes = new Uint8Array(buffer)
  const view = new DataView(buffer)

  for (let i = 0; i < 8; i++) {
    const byteVal = Number.parseInt(slice.substring(i * 2, i * 2 + 2), 16)
    if (Number.isNaN(byteVal)) return null
    bytes[i] = byteVal
  }

  const value = view.getFloat64(0, littleEndian)
  return Number.isFinite(value) ? value : null
}

function readUint32FromHex(hex: string, charOffset: number, littleEndian: boolean): number | null {
  const slice = hex.substring(charOffset, charOffset + 8)
  if (slice.length !== 8) return null

  const buffer = new ArrayBuffer(4)
  const bytes = new Uint8Array(buffer)
  const view = new DataView(buffer)

  for (let i = 0; i < 4; i++) {
    const byteVal = Number.parseInt(slice.substring(i * 2, i * 2 + 2), 16)
    if (Number.isNaN(byteVal)) return null
    bytes[i] = byteVal
  }

  return view.getUint32(0, littleEndian)
}

function parseEWKBPointHex(hex: string): LatLng | null {
  try {
    const cleanHex = hex.trim()
    if (cleanHex.length < 42 || !/^[0-9a-fA-F]+$/.test(cleanHex)) return null

    const isLittleEndian = cleanHex.startsWith('01')
    const wkbType = readUint32FromHex(cleanHex, 2, isLittleEndian)
    if (wkbType === null || (wkbType & 0xff) !== 1) return null

    const hasSRID = (wkbType & 0x20000000) !== 0
    const offset = hasSRID ? 18 : 10

    const lng = readFloat64FromHex(cleanHex, offset, isLittleEndian)
    const lat = readFloat64FromHex(cleanHex, offset + 16, isLittleEndian)

    if (
      lng !== null &&
      lat !== null &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    ) {
      return { lat, lng }
    }
  } catch {
    // fallback
  }
  return null
}

function parseEWKBLineStringHex(hex: string): LatLng[] | null {
  try {
    const cleanHex = hex.trim()
    if (cleanHex.length < 26 || !/^[0-9a-fA-F]+$/.test(cleanHex)) return null

    const isLittleEndian = cleanHex.startsWith('01')
    const wkbType = readUint32FromHex(cleanHex, 2, isLittleEndian)
    if (wkbType === null || (wkbType & 0xff) !== 2) return null

    const hasSRID = (wkbType & 0x20000000) !== 0
    const countOffset = hasSRID ? 18 : 10
    const numPoints = readUint32FromHex(cleanHex, countOffset, isLittleEndian)
    if (numPoints === null || numPoints <= 0) return null

    const coordsOffset = countOffset + 8
    if (cleanHex.length < coordsOffset + numPoints * 32) return null

    const points: LatLng[] = []
    for (let i = 0; i < numPoints; i++) {
      const pointOffset = coordsOffset + i * 32
      const lng = readFloat64FromHex(cleanHex, pointOffset, isLittleEndian)
      const lat = readFloat64FromHex(cleanHex, pointOffset + 16, isLittleEndian)
      if (lng === null || lat === null) return null
      points.push({ lat, lng })
    }

    return points
  } catch {
    return null
  }
}

export function parsePostGISPoint(point: unknown): LatLng {
  return parsePostGISPointSafe(point) ?? DEFAULT_CENTER
}

export function parsePostGISPointSafe(point: unknown): LatLng | null {
  if (!point) return null

  if (typeof point === 'object' && !Array.isArray(point)) {
    const record = point as Record<string, unknown>

    // 1. GeoJSON: { type: 'Point', coordinates: [lng, lat] }
    if (Array.isArray(record.coordinates) && record.coordinates.length >= 2) {
      const lng = Number(record.coordinates[0])
      const lat = Number(record.coordinates[1])
      if (Number.isFinite(lat) && Number.isFinite(lng)) return { lat, lng }
    }

    // 2. Already LatLng: { lat, lng }
    if (typeof record.lat === 'number' && typeof record.lng === 'number') {
      if (Number.isFinite(record.lat) && Number.isFinite(record.lng)) {
        return { lat: record.lat, lng: record.lng }
      }
    }
  }

  // 3. Array: [lng, lat]
  if (Array.isArray(point) && point.length >= 2) {
    const lng = Number(point[0])
    const lat = Number(point[1])
    if (Number.isFinite(lat) && Number.isFinite(lng)) return { lat, lng }
  }

  // 4. String: WKT or EWKB Hex
  if (typeof point === 'string') {
    const wktMatch = point.match(/POINT\s*\(\s*([-\d.]+)\s+([-\d.]+)\s*\)/i)
    if (wktMatch) {
      const lng = Number.parseFloat(wktMatch[1])
      const lat = Number.parseFloat(wktMatch[2])
      if (Number.isFinite(lat) && Number.isFinite(lng)) return { lat, lng }
    }

    const ewkbPoint = parseEWKBPointHex(point)
    if (ewkbPoint) return ewkbPoint
  }

  return null
}

/**
 * Converts a LatLng back to PostGIS Point GeoJSON format.
 */
export function toPostGISPoint(latLng: LatLng): PostGISPoint {
  return {
    type: 'Point',
    coordinates: [latLng.lng, latLng.lat],
  }
}

/**
 * Converts a PostGISPoint or LatLng to WKT POINT(lng lat) for PostgREST writes.
 */
export function toPostGISPointWKT(point: PostGISPoint | LatLng): string {
  if ('coordinates' in point) {
    return `POINT(${point.coordinates[0]} ${point.coordinates[1]})`
  }
  return `POINT(${point.lng} ${point.lat})`
}

/**
 * Extracts an array of LatLng coordinates from a PostGIS LineString (GeoJSON, WKT, or EWKB hex).
 */
export function parsePostGISLineString(line: unknown): LatLng[] {
  if (!line) return []

  if (typeof line === 'object' && !Array.isArray(line)) {
    const record = line as Record<string, unknown>
    if (record.type === 'LineString' && Array.isArray(record.coordinates)) {
      return record.coordinates
        .filter((pair): pair is [number, number] => Array.isArray(pair) && pair.length >= 2)
        .map(([lng, lat]) => ({ lat: Number(lat), lng: Number(lng) }))
        .filter((coord) => Number.isFinite(coord.lat) && Number.isFinite(coord.lng))
    }
  }

  if (typeof line === 'string') {
    const wktMatch = line.match(/LINESTRING\s*\(([^)]+)\)/i)
    if (wktMatch) {
      return wktMatch[1]
        .split(',')
        .map((pair) => {
          const [lngStr, latStr] = pair.trim().split(/\s+/)
          return { lat: Number.parseFloat(latStr), lng: Number.parseFloat(lngStr) }
        })
        .filter((coord) => Number.isFinite(coord.lat) && Number.isFinite(coord.lng))
    }

    const ewkbLine = parseEWKBLineStringHex(line)
    if (ewkbLine) return ewkbLine
  }

  return []
}

/**
 * Normalizes any PostGIS LineString representation to GeoJSON or null.
 */
export function toPostGISLineStringGeoJSON(line: unknown): PostGISLineString | null {
  const coords = parsePostGISLineString(line)
  if (coords.length < 2) return null
  return {
    type: 'LineString',
    coordinates: coords.map(({ lng, lat }) => [lng, lat]),
  }
}

/**
 * Converts a PostGISLineString or LatLng[] to WKT LINESTRING(...) for PostgREST writes.
 */
export function toPostGISLineStringWKT(line: PostGISLineString | LatLng[]): string {
  const pairs = Array.isArray(line)
    ? line.map(({ lng, lat }) => `${lng} ${lat}`)
    : line.coordinates.map(([lng, lat]) => `${lng} ${lat}`)
  return `LINESTRING(${pairs.join(', ')})`
}
