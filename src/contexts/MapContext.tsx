import { useState } from 'react'
import type { ReactNode } from 'react'
import type { POIMarker } from '@/types/poi'
import type { LatLng } from '@/types/geo'
import { MapContext, type MapLayoutMode } from './useMapContext'

const DEFAULT_CENTER: LatLng = { lat: -7.7956, lng: 110.3695 }

export function MapProvider({ children }: { children: ReactNode }) {
  const [pois, setPois] = useState<POIMarker[]>([])
  const [center, setCenter] = useState<LatLng>(DEFAULT_CENTER)
  const [zoom, setZoom] = useState(13)
  const [selectedPOI, setSelectedPOI] = useState<POIMarker | null>(null)
  const [routePoints, setRoutePoints] = useState<LatLng[]>([])
  const [layoutMode, setLayoutMode] = useState<MapLayoutMode>('fullscreen')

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
        layoutMode,
        setLayoutMode,
      }}
    >
      {children}
    </MapContext.Provider>
  )
}
