import { useState } from 'react'
import { Coins, Flame, Heart, MapPin, Sparkles, User } from 'lucide-react'


interface ItineraryCeritaSubPanelProps {
  onApplyRoute: (routeTitle: string) => void
}

const COMMUNITY_ROUTES = [
  {
    id: 'cr-1',
    author: 'Budi Santoso',
    role: 'Local Guide',
    likes: 142,
    title: '2D1N Magelang Heritage & Sunrise',
    description: 'Rute santai akhir pekan menyusuri candi kuno dan kuliner khas Magelang dengan akses transportasi publik.',
    destinations: '6 Destinasi',
    estimatedCost: 'Rp450.000'
  },
  {
    id: 'cr-2',
    author: 'Rina Wijaya',
    role: 'Traveler',
    likes: 98,
    title: 'Wisata Alam & Rafting Sungai Elo',
    description: 'Rute petualangan alam dan adrenalin untuk rombongan teman kantor yang ingin mencoba arung jeram seru.',
    destinations: '4 Destinasi',
    estimatedCost: 'Rp350.000'
  },
  {
    id: 'cr-3',
    author: 'Klub Kuliner Jawa',
    role: 'Local Community',
    likes: 215,
    title: 'Food Tour Magelang 1 Hari Kenyang',
    description: 'Jelajahi getuk trio, kupat tahu pojok, dan wedang ronde alun-alun legendaris dalam satu hari penuh.',
    destinations: '5 Titik Kuliner',
    estimatedCost: 'Rp120.000'
  }
]

export function ItineraryCeritaSubPanel({ onApplyRoute }: ItineraryCeritaSubPanelProps) {
  const [activeTab, setActiveTab] = useState<'trending' | 'recent'>('trending')

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-neutral-100">
      <h2 className="font-display text-base font-black uppercase tracking-tight text-neutral-900 pb-3 border-b-2 border-neutral-900">
        Rekomendasi Rute Komunitas
      </h2>

      {/* Tabs: Trending vs Terbaru (Figma 37:460) */}
      <div className="flex border-2 border-neutral-900 bg-white h-[38px] shadow-hard-sm">
        <button
          onClick={() => setActiveTab('trending')}
          className={`flex-1 flex items-center justify-center text-xs font-black uppercase tracking-wider transition-all cursor-pointer gap-1.5 ${
            activeTab === 'trending'
              ? 'bg-bauhaus-yellow text-neutral-900'
              : 'bg-white text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          <Flame size={15} strokeWidth={2.5} />
          <span>Trending</span>
        </button>
        <button
          onClick={() => setActiveTab('recent')}
          className={`flex-1 flex items-center justify-center text-xs font-black uppercase tracking-wider transition-all cursor-pointer gap-1.5 border-l-2 border-neutral-900 ${
            activeTab === 'recent'
              ? 'bg-bauhaus-yellow text-neutral-900'
              : 'bg-white text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          <Sparkles size={15} strokeWidth={2.5} />
          <span>Terbaru</span>
        </button>
      </div>

      {/* Community Route Cards List */}
      <div className="space-y-3">
        {COMMUNITY_ROUTES.map((item) => (
          <div
            key={item.id}
            className="bg-white border-2 border-neutral-900 p-3.5 shadow-hard-sm hover:translate-x-[1px] hover:translate-y-[1px] transition-all"
          >
            {/* Author Header */}
            <div className="flex items-center gap-2.5 mb-2.5">
              <div className="size-[34px] bg-bauhaus-blue border-2 border-neutral-900 shadow-hard-sm flex items-center justify-center text-xs shrink-0 text-white font-black">
                <User size={18} strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display font-black text-xs uppercase tracking-tight text-neutral-900 truncate leading-tight">
                  {item.author}
                </p>
                <p className="text-[10px] font-bold text-neutral-600 uppercase tracking-wider flex items-center gap-1.5 mt-0.5">
                  <span>{item.role}</span>
                  <span>•</span>
                  <Heart fill='currentColor' size={12} strokeWidth={2} className="text-bauhaus-red fill-bauhaus-red" />
                  <span>{item.likes}</span>
                </p>
              </div>
            </div>

            {/* Route Content */}
            <h4 className="font-display font-black text-xs uppercase tracking-tight text-neutral-900 mb-1">
              {item.title}
            </h4>
            <p className="text-xs text-neutral-700 font-medium leading-relaxed mb-2.5 line-clamp-2">
              {item.description}
            </p>

            {/* Meta Tags */}
            <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-wider text-bauhaus-blue mb-3">
              <span className="flex items-center gap-1">
                <MapPin size={12} strokeWidth={2.5} className="text-neutral-900" />
                <span>{item.destinations}</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Coins size={12} strokeWidth={2.5} className="text-neutral-900" />
                <span>Est. {item.estimatedCost}</span>
              </span>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => onApplyRoute(item.title)}
                className="h-[30px] px-3.5 bg-bauhaus-yellow hover:bg-bauhaus-yellow/90 text-neutral-900 border-2 border-neutral-900 font-black text-[10px] uppercase tracking-wider flex items-center justify-center shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer rounded-none"
              >
                Gunakan Rute Ini
              </button>
              <button
                onClick={() => alert(`Detail rute: ${item.title}`)}
                className="h-[30px] px-3.5 bg-white hover:bg-neutral-100 text-neutral-900 border-2 border-neutral-900 font-black text-[10px] uppercase tracking-wider flex items-center justify-center shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer rounded-none"
              >
                Buka Detail
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
