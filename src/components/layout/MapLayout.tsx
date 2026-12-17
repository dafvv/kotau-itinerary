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
    <div className="h-dvh overflow-hidden bg-cream text-ink-900 flex flex-col font-sans">
      <TopNavbar compact />

      <div className="relative flex-1 min-h-0 flex flex-row overflow-hidden">
        {/* Desktop Left Panel / Mobile & Tablet Bottom Sheet */}
        <div
          className={`fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] md:bottom-0 lg:static lg:inset-auto lg:w-auto lg:h-full z-20 flex flex-col ${SNAP_HEIGHT_CLASS[sheetSnap]} bg-paper rounded-t-[32px] shadow-[0_-16px_44px_rgba(23,34,56,0.16)] overflow-hidden transition-[height] duration-300 ease-[var(--ease-soft)] lg:rounded-none lg:shadow-none lg:bg-transparent lg:overflow-visible`}
        >
          {/* Mobile & Tablet Sheet Handle Bar */}
          <div
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            className="lg:hidden shrink-0 px-4 pt-2.5 pb-2 border-b border-divider bg-paper touch-none select-none"
          >
            <div className="flex justify-center mb-1.5">
              <span
                aria-hidden="true"
                className="w-11 h-1.5 rounded-full bg-hairline"
              />
            </div>

            <div className="flex items-center justify-between gap-2 h-8">
              {sheetSnap === 'peek' ? (
                <>
                  <span className="font-display round-display font-bold text-sm text-ink-900 truncate">
                    {sheetTitle || 'Daftar & Rute'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSheetSnap('half')}
                    aria-label="Buka panel daftar dan rute"
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-[12px] bg-crest-sky text-ink-900 text-xs font-display round-display font-extrabold cursor-pointer shrink-0"
                  >
                    <ChevronUp size={14} strokeWidth={2.25} aria-hidden="true" />
                    <span>Buka</span>
                  </button>
                </>
              ) : (
                <>
                  <span className="text-xs font-display round-display font-bold text-ink-500 truncate">
                    {sheetTitle || 'Daftar & Rute'}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSheetSnap('peek')}
                      aria-label="Tampilkan peta penuh"
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-[12px] bg-field hover:bg-surface-hover text-ink-900 text-xs font-display round-display font-extrabold transition-colors cursor-pointer"
                    >
                      <MapIcon size={13} strokeWidth={2.25} aria-hidden="true" />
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
                      className="w-8 h-8 rounded-[12px] bg-field hover:bg-surface-hover text-ink-900 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      {sheetSnap === 'full' ? (
                        <ChevronDown size={15} strokeWidth={2.25} aria-hidden="true" />
                      ) : (
                        <ChevronUp size={15} strokeWidth={2.25} aria-hidden="true" />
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
                <div className="w-full lg:w-[430px] h-full bg-paper lg:shadow-[inset_-1px_0_0_var(--color-hairline)] flex items-center justify-center">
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
