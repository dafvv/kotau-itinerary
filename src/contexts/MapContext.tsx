import { useState, type ReactNode } from 'react'
import type { POIMarker } from '@/types/poi'
import type { LatLng } from '@/types/geo'
import { MapContext, type MapLayoutMode, type MapMobileView } from './useMapContext'

const DEFAULT_CENTER: LatLng = { lat: -7.7956, lng: 110.3695 }

export function MapProvider({ children }: { children: ReactNode }) {
  const [pois, setPois] = useState<POIMarker[]>([])
  const [center, setCenter] = useState<LatLng>(DEFAULT_CENTER)
  const [zoom, setZoom] = useState(13)
  const [selectedPOI, setSelectedPOI] = useState<POIMarker | null>(null)
  const [routePoints, setRoutePoints] = useState<LatLng[]>([])
  const [layoutMode, setLayoutMode] = useState<MapLayoutMode>('fullscreen')
  const [mobileView, setMobileView] = useState<MapMobileView>('panel')
  const [numberedMarkers, setNumberedMarkers] = useState(false)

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
        mobileView,
        setMobileView,
        numberedMarkers,
        setNumberedMarkers,
      }}
    >
      {children}
    </MapContext.Provider>
  )
}
