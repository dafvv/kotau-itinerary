import { Coins, Map, MapPin, Users } from 'lucide-react'

export type ItineraryTab = 'itinerary' | 'budget' | 'titik' | 'cerita'

interface ItineraryBuilderNavRailProps {
  activeTab: ItineraryTab
  onSelectTab: (tab: ItineraryTab) => void
}

const NAV_ITEMS = [
  { id: 'itinerary' as const, label: 'Itinerary', icon: Map },
  { id: 'budget' as const, label: 'Budget', icon: Coins },
  { id: 'titik' as const, label: 'Titik', icon: MapPin },
  { id: 'cerita' as const, label: 'Cerita', icon: Users },
]

export function ItineraryBuilderNavRail({ activeTab, onSelectTab }: ItineraryBuilderNavRailProps) {
  return (
    <aside className="w-[84px] shrink-0 bg-white border-r-4 border-neutral-900 flex flex-col items-center justify-between py-4 h-full z-20 shadow-hard-sm">
      <div className="flex flex-col items-center gap-4 w-full">
        {/* Tab Switchers */}
        <div className="flex flex-col items-center gap-2.5 w-full">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id
            const Icon = item.icon
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-[68px] h-[58px] flex flex-col items-center justify-center transition-all cursor-pointer rounded-none border-2 ${
                  isActive
                    ? 'bg-bauhaus-yellow text-neutral-900 border-neutral-900 shadow-hard-sm font-black'
                    : 'bg-white text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 border-transparent hover:border-neutral-900 font-bold'
                }`}
                title={item.label}
              >
                <Icon size={20} strokeWidth={2.5} className="mb-1" />
                <span className="text-[11px] font-black leading-tight uppercase tracking-wider">
                  {item.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </aside>
  )
}
