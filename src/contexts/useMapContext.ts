import { createContext, useContext } from 'react'
import type { POIMarker } from '@/types/poi'
import type { LatLng } from '@/types/geo'

export type MapLayoutMode = 'fullscreen' | 'sidebar'
export type MapMobileView = 'panel' | 'map'
export type MapSheetSnap = 'peek' | 'half' | 'full'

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
  mobileView: MapMobileView
  setMobileView: (view: MapMobileView) => void
  sheetSnap: MapSheetSnap
  setSheetSnap: (snap: MapSheetSnap) => void
  sheetTitle?: string
  setSheetTitle: (title: string) => void
  numberedMarkers: boolean
  setNumberedMarkers: (enabled: boolean) => void
}

export const MapContext = createContext<MapContextState | null>(null)

export function useMapContext() {
  const context = useContext(MapContext)
  if (!context) {
    throw new Error('useMapContext must be used within a MapProvider')
  }
  return context
}
