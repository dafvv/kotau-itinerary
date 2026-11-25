import { createContext, useContext } from 'react'
import type { POIMarker } from '@/types/poi'
import type { LatLng } from '@/types/geo'

export type MapLayoutMode = 'fullscreen' | 'sidebar'

export interface MapContextState {
  pois: POIMarker[]
  setPois: (pois: POIMarker[]) => void
  center: LatLng
  setCenter: (center: LatLng) => void
  zoom: number
  setZoom: (zoom: number) => void
  selectedPOI: POIMarker | null
  setSelectedPOI: (poi: POIMarker | null) => void
  routePoints: LatLng[]
  setRoutePoints: (points: LatLng[]) => void
  layoutMode: MapLayoutMode
  setLayoutMode: (mode: MapLayoutMode) => void
}

export const MapContext = createContext<MapContextState | null>(null)

export function useMapContext() {
  const context = useContext(MapContext)
  if (!context) {
    throw new Error('useMapContext must be used within a MapProvider')
  }
  return context
}
