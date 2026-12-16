import { Suspense, useRef, type PointerEvent } from 'react'
import { Outlet } from 'react-router-dom'
import { ChevronDown, ChevronUp, Map as MapIcon } from 'lucide-react'
import { MapProvider } from '@/contexts/MapContext'
import { useMapContext, type MapSheetSnap } from '@/contexts/useMapContext'
import { KotaUMap } from '@/components/map/MapContainer'
import { PageLoading } from '@/components/ui/PageLoading'
import { TopNavbar } from './TopNavbar'
import { MobileBottomNav } from './MobileBottomNav'

const SNAP_HEIGHT_CLASS: Record<MapSheetSnap, string> = {
  peek: 'h-[72px]',
  half: 'h-[52dvh]',
  full: 'h-[calc(100dvh-8.5rem)] md:h-[calc(100dvh-5rem)]',
}

const DRAG_THRESHOLD_PX = 36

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
  const { sheetSnap, setSheetSnap, sheetTitle } = useMapContext()
  const dragStartY = useRef<number | null>(null)

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return
    dragStartY.current = e.clientY
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStartY.current === null) return
    const deltaY = e.clientY - dragStartY.current
    dragStartY.current = null

    if (deltaY <= -DRAG_THRESHOLD_PX) {
      setSheetSnap(sheetSnap === 'peek' ? 'half' : 'full')
    } else if (deltaY >= DRAG_THRESHOLD_PX) {
      setSheetSnap(sheetSnap === 'full' ? 'half' : 'peek')
    }
  }

  const handlePointerCancel = () => {
    dragStartY.current = null
  }

  return (
    <div className="h-dvh overflow-hidden bg-surface text-ink-900 flex flex-col font-sans">
      <TopNavbar />

      <div className="relative flex-1 min-h-0 flex flex-row overflow-hidden">
        {/* Desktop Left Panel / Mobile & Tablet Bottom Sheet */}
        <div
          className={`fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] md:bottom-0 lg:static lg:inset-auto lg:w-auto lg:h-full z-20 flex flex-col ${SNAP_HEIGHT_CLASS[sheetSnap]} bg-surface-card rounded-t-[28px] border-t border-x border-ink-200/80 shadow-lg overflow-hidden transition-[height] duration-300 ease-[var(--ease-soft)] lg:rounded-none lg:border-0 lg:shadow-none lg:bg-transparent lg:overflow-visible`}
        >
          {/* Mobile & Tablet Sheet Handle Bar */}
          <div
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            className="lg:hidden shrink-0 px-4 pt-2.5 pb-2 border-b border-ink-200/60 bg-surface-card touch-none select-none"
          >
            <div className="flex justify-center mb-1.5">
              <span
                aria-hidden="true"
                className="w-10 h-1.5 rounded-full bg-ink-200"
              />
            </div>

            <div className="flex items-center justify-between gap-2 h-8">
              {sheetSnap === 'peek' ? (
                <>
                  <span className="font-display font-semibold text-sm text-ink-900 truncate">
                    {sheetTitle || 'Daftar & Rute'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSheetSnap('half')}
                    aria-label="Buka panel daftar dan rute"
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-pastel-sky text-pastel-sky-ink border border-pastel-sky-border text-xs font-ui-round font-semibold cursor-pointer shrink-0"
                  >
                    <ChevronUp size={14} strokeWidth={2} aria-hidden="true" />
                    <span>Buka</span>
                  </button>
                </>
              ) : (
                <>
                  <span className="text-xs font-ui-round font-semibold text-ink-500 truncate">
                    {sheetTitle || 'Daftar & Rute'}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSheetSnap('peek')}
                      aria-label="Tampilkan peta penuh"
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-subtle hover:bg-surface-hover text-ink-700 text-xs font-ui-round font-semibold transition-colors cursor-pointer"
                    >
                      <MapIcon size={13} strokeWidth={2} aria-hidden="true" />
                      <span>Peta</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSheetSnap(sheetSnap === 'full' ? 'half' : 'full')
                      }
                      aria-label={
                        sheetSnap === 'full'
                          ? 'Perkecil panel ke setengah layar'
                          : 'Perluas panel penuh'
                      }
                      className="w-7 h-7 rounded-full bg-surface-subtle hover:bg-surface-hover text-ink-700 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      {sheetSnap === 'full' ? (
                        <ChevronDown size={15} strokeWidth={2} aria-hidden="true" />
                      ) : (
                        <ChevronUp size={15} strokeWidth={2} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Outlet Content */}
          <div
            className={
              sheetSnap === 'peek'
                ? 'hidden lg:flex flex-1 min-h-0'
                : 'flex-1 min-h-0 flex overflow-hidden'
            }
          >
            <Suspense
              fallback={
                <div className="w-full lg:w-[430px] h-full bg-surface-card border-r border-ink-200/80 flex items-center justify-center">
                  <PageLoading />
                </div>
              }
            >
              <Outlet />
            </Suspense>
          </div>
        </div>

        {/* Right Persistent Leaflet Map (always live & interactive underneath on mobile/tablet) */}
        <div className="absolute inset-0 lg:static lg:flex-1 lg:h-full z-0">
          <GlobalMapConnector />
        </div>
      </div>

      {/* Reserve bottom bar height on phone so map attribution stays clear of MobileBottomNav */}
      <div className="h-16 md:hidden shrink-0" aria-hidden="true" />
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
