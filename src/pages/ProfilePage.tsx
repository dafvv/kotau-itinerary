import { useParams } from 'react-router-dom'

export function ProfilePage() {
  const { username } = useParams<{ username: string }>()

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="bg-white border-2 border-neutral-900 shadow-hard p-8 mb-8 flex items-center gap-6">
        <div className="w-24 h-24 bg-bauhaus-blue rounded-full border-4 border-neutral-900 flex items-center justify-center text-white text-3xl font-black shadow-hard-sm">
          {username?.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="font-display text-4xl font-black uppercase text-neutral-900 mb-2 tracking-tighter">@{username}</h1>
          <p className="font-bold text-xs uppercase tracking-wider text-neutral-600">Traveler</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-neutral-50 border-2 border-neutral-900 p-6 shadow-hard-sm">
          <h2 className="font-display text-2xl font-bold uppercase text-neutral-900 mb-4 tracking-tighter">Public Itineraries</h2>
          <p className="text-neutral-600 text-sm">No itineraries found.</p>
        </div>
        <div className="bg-neutral-50 border-2 border-neutral-900 p-6 shadow-hard-sm">
          <h2 className="font-display text-2xl font-bold uppercase text-neutral-900 mb-4 tracking-tighter">Recent Activity</h2>
          <p className="text-neutral-600 text-sm">No recent activity.</p>
        </div>
      </div>
    </div>
  )
}
