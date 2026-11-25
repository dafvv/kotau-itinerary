import { useSearchParams } from 'react-router-dom'
import { DashboardHeader, type DashboardTab } from '@/components/dashboard/DashboardHeader'
import { DashboardHomeView } from '@/features/dashboard/DashboardHomeView'
import { PanduanTravelView } from '@/features/dashboard/PanduanTravelView'
import { KomunitasFeedView } from '@/features/dashboard/KomunitasFeedView'
import { AccountProfileView } from '@/features/dashboard/AccountProfileView'

interface DashboardPageProps {
  defaultTab?: DashboardTab
}

const VALID_TABS: readonly DashboardTab[] = ['home', 'panduan', 'komunitas', 'akun']

function isValidDashboardTab(value: string | null): value is DashboardTab {
  return value !== null && (VALID_TABS as readonly string[]).includes(value)
}

export function DashboardPage({ defaultTab = 'home' }: DashboardPageProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const activeTab: DashboardTab = isValidDashboardTab(tabParam) ? tabParam : defaultTab

  const handleTabChange = (tab: DashboardTab) => {
    setSearchParams({ tab })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen w-full bg-[#F0F0F0] flex flex-col font-sans text-neutral-900">
      {/* ── Top Bar (Shared Header) ── */}
      <DashboardHeader activeTab={activeTab} onTabChange={handleTabChange} />

      {/* ── Main Content Container (Figma 1280px max-width) ── */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 py-8">
        {activeTab === 'home' && <DashboardHomeView />}
        {activeTab === 'panduan' && <PanduanTravelView />}
        {activeTab === 'komunitas' && <KomunitasFeedView />}
        {activeTab === 'akun' && <AccountProfileView />}
      </main>
    </div>
  )
}
