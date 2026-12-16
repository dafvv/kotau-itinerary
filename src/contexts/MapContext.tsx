import { useCallback, useState, type ReactNode } from 'react'
import type { POIMarker } from '@/types/poi'
import type { LatLng } from '@/types/geo'
import {
  MapContext,
  type MapLayoutMode,
  type MapMobileView,
  type MapSheetSnap,
} from './useMapContext'

const DEFAULT_CENTER: LatLng = { lat: -7.7956, lng: 110.3695 }

export function MapProvider({ children }: { children: ReactNode }) {
  const [pois, setPois] = useState<POIMarker[]>([])
  const [center, setCenter] = useState<LatLng>(DEFAULT_CENTER)
  const [zoom, setZoom] = useState(13)
  const [selectedPOI, setSelectedPOI] = useState<POIMarker | null>(null)
  const [routePoints, setRoutePoints] = useState<LatLng[]>([])
  const [layoutMode, setLayoutMode] = useState<MapLayoutMode>('fullscreen')
  const [sheetSnap, setSheetSnap] = useState<MapSheetSnap>('half')
  const [sheetTitle, setSheetTitle] = useState<string>('Daftar & Rute')
  const [numberedMarkers, setNumberedMarkers] = useState(false)

  const mobileView: MapMobileView = sheetSnap === 'peek' ? 'map' : 'panel'

  const setMobileView = useCallback((view: MapMobileView) => {
    if (view === 'map') {
      setSheetSnap('peek')
    } else {
      setSheetSnap((prev) => (prev === 'peek' ? 'half' : prev))
    }
  }, [])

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
        sheetSnap,
        setSheetSnap,
        sheetTitle,
        setSheetTitle,
        numberedMarkers,
        setNumberedMarkers,
      }}
    >
      {children}
    </MapContext.Provider>
  )
}
