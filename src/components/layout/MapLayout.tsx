import { Outlet } from 'react-router-dom'
import { Suspense } from 'react'
import { MapProvider } from '@/contexts/MapContext'
import { useMapContext } from '@/contexts/useMapContext'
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
      <MapLayoutContent />
    </MapProvider>
  )
}

function MapLayoutContent() {
  const { layoutMode } = useMapContext()
  const isSidebar = layoutMode === 'sidebar'

  return (
    <div className="w-full h-full relative overflow-hidden flex flex-row">
      {/* Foreground Content Container (Panel on the left on desktop) */}
      <div
        className={
          isSidebar
            ? 'absolute inset-0 lg:static lg:w-auto lg:h-full z-10 pointer-events-none'
            : 'absolute inset-0 z-10 pointer-events-none'
        }
      >
        <Suspense fallback={<PageLoading />}>
          <Outlet />
        </Suspense>
      </div>

      {/* Map Container: strictly beside panel on the right on desktop */}
      <div
        className={
          isSidebar
            ? 'absolute inset-0 lg:static lg:flex-1 lg:h-full z-0'
            : 'absolute inset-0 z-0'
        }
      >
        <GlobalMapConnector />
      </div>
    </div>
  )
}

/**
 * Internal component to connect the KotaUMap to the MapContext
 */
function GlobalMapConnector() {
  const { pois, center, zoom, selectedPOI, setSelectedPOI, routePoints, numberedMarkers } =
    useMapContext()

  return (
    <KotaUMap
      pois={pois}
      selectedPOI={selectedPOI}
      center={center}
      zoom={zoom}
      height="100%"
      onPOIClick={setSelectedPOI}
      routePoints={routePoints}
      numberedMarkers={numberedMarkers}
    />
  )
}
