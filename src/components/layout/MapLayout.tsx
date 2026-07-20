import { Outlet } from 'react-router-dom'
import { Suspense } from 'react'
import { MapProvider, useMapContext } from '@/contexts/MapContext'
import { KotaUMap } from '@/components/map/MapContainer'
import { PageLoading } from '@/components/ui/PageLoading'

/**
 * A global map layout that keeps the Map component mounted persistently.
 * 
 * Pages like /explore, /itinerary, and /listing render inside the <Outlet>.
 * Because the Map is outside the Outlet, navigating between these pages
 * does NOT unmount or reload the map, eliminating flickering and network overhead.
 */
export function MapLayout() {
  return (
    <MapProvider>
      <div className="w-full h-full relative overflow-hidden">
        {/* Background Map */}
        <div className="absolute inset-0 z-0">
          <GlobalMapConnector />
        </div>
        
        <div className="absolute inset-0 z-10 pointer-events-none">
          <Suspense fallback={<PageLoading />}>
            <Outlet />
          </Suspense>
        </div>
      </div>
    </MapProvider>
  )
}

/**
 * Internal component to connect the KotaUMap to the MapContext
 */
function GlobalMapConnector() {
  const { pois, center, zoom, selectedPOI, setSelectedPOI, routePoints } = useMapContext()
  
  return (
    <KotaUMap
      pois={pois}
      selectedPOI={selectedPOI}
      center={center}
      zoom={zoom}
      height="100%"
      onPOIClick={setSelectedPOI}
      routePoints={routePoints}
    />
  )
}
