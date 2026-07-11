import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import type { POIMarker } from '@/types/poi'
import type { LatLng } from '@/types/geo'

interface MapContextState {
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
}

const DEFAULT_CENTER: LatLng = { lat: -7.7956, lng: 110.3695 }

const MapContext = createContext<MapContextState | null>(null)

export function MapProvider({ children }: { children: ReactNode }) {
  const [pois, setPois] = useState<POIMarker[]>([])
  const [center, setCenter] = useState<LatLng>(DEFAULT_CENTER)
  const [zoom, setZoom] = useState(13)
  const [selectedPOI, setSelectedPOI] = useState<POIMarker | null>(null)
  const [routePoints, setRoutePoints] = useState<LatLng[]>([])

  return (
    <MapContext.Provider
      value={{
        pois,
        setPois,
        center,
        setCenter,
        zoom,
        setZoom,
        selectedPOI,
        setSelectedPOI,
        routePoints,
        setRoutePoints,
      }}
    >
      {children}
    </MapContext.Provider>
  )
}

export function useMapContext() {
  const context = useContext(MapContext)
  if (!context) {
    throw new Error('useMapContext must be used within a MapProvider')
  }
  return context
}
