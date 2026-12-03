import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { MapProvider } from '@/contexts/MapContext'
import { useMapContext } from '@/contexts/useMapContext'
import { KotaUMap } from '@/components/map/MapContainer'
import { PageLoading } from '@/components/ui/PageLoading'
import { TopNavbar } from './TopNavbar'
import { MobileBottomNav } from './MobileBottomNav'

/**
 * Split map layout shell keeping the Leaflet map persistently mounted
 * across /explore and /itinerary/:id navigation.
 */
export function MapLayout() {
  return (
    <MapProvider>
      <MapLayoutShell />
    </MapProvider>
  )
}

function MapLayoutShell() {
  const { mobileView } = useMapContext()

  return (
    <div className="min-h-dvh bg-surface text-stone-900 flex flex-col font-sans">
      <TopNavbar />

      <div className="relative flex-1 h-[calc(100dvh-8rem)] md:h-[calc(100dvh-4rem)] overflow-hidden flex flex-row">
        {/* Left Panel / Drawer Outlet */}
        <div className="absolute inset-0 lg:static lg:w-auto lg:h-full z-10 pointer-events-none flex">
          <Suspense fallback={<PageLoading />}>
            <Outlet />
          </Suspense>
        </div>

        {/* Right Persistent Leaflet Map */}
        <div
          className={`absolute inset-0 lg:static lg:flex-1 lg:h-full z-0 ${
            mobileView === 'panel' ? 'hidden lg:block' : 'block'
          }`}
        >
          <GlobalMapConnector />
        </div>
      </div>

      <MobileBottomNav />
    </div>
  )
}

function GlobalMapConnector() {
  const {
    pois,
    center,
    zoom,
    selectedPOI,
    setSelectedPOI,
    routePoints,
    numberedMarkers,
  } = useMapContext()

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
