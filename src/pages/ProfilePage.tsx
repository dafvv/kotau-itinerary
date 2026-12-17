import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  BookOpen,
  Building2,
  CheckCircle2,
  Compass,
  Globe,
  MapPin,
  MessageSquare,
  Route,
  Store,
  Users,
} from 'lucide-react'
import {
  fetchFollowCounts,
  fetchProfileByUsername,
} from '@/lib/api/social'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/features/auth/useAuth'
import { handleImageError, DEFAULT_IMAGE_FALLBACK } from '@/lib/imageFallback'
import {
  Badge,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  PageLoading,
  Tabs,
  type TabOption,
} from '@/components/ui'
import { FollowButton } from '@/features/feed/FollowButton'

type ProfileTab = 'posts' | 'itineraries' | 'guides'

const PROFILE_TABS: readonly TabOption<ProfileTab>[] = [
  { id: 'posts', label: 'Postingan', icon: <MessageSquare size={15} strokeWidth={1.75} /> },
  { id: 'itineraries', label: 'Itinerary', icon: <Route size={15} strokeWidth={1.75} /> },
  { id: 'guides', label: 'Panduan', icon: <BookOpen size={15} strokeWidth={1.75} /> },
]

export function ProfilePage() {
  const { username = '' } = useParams<{ username: string }>()
  const { user } = useAuth()

  const [activeTab, setActiveTab] = useState<ProfileTab>('posts')

  const {
    data: profile,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['public-profile', username],
    queryFn: () => fetchProfileByUsername(username),
    enabled: !!username,
  })

  const { data: followCounts = { followers: 0, following: 0 } } = useQuery({
    queryKey: ['follow-counts', profile?.id],
    queryFn: () => fetchFollowCounts(profile!.id),
    enabled: !!profile?.id,
  })

  const {
    data: publicPosts = [],
    isLoading: postsLoading,
    isError: postsError,
    refetch: refetchPosts,
  } = useQuery({
    queryKey: ['profile-posts', profile?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('id, content, image_urls, city, like_count, comment_count, created_at')
        .eq('author_id', profile!.id)
        .eq('is_deleted', false)
        .order('created_at', { ascending: false })
        .limit(20)
      if (error) throw error
      return data ?? []
    },
    enabled: !!profile?.id && activeTab === 'posts',
  })

  const {
    data: publicItineraries = [],
    isLoading: itinerariesLoading,
    isError: itinerariesError,
    refetch: refetchItineraries,
  } = useQuery({
    queryKey: ['profile-itineraries', profile?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('itineraries')
        .select('id, title, city, duration_days, cover_image_url, visibility, updated_at')
        .eq('creator_id', profile!.id)
        .in('visibility', ['view_only', 'collaborative'])
        .order('updated_at', { ascending: false })
        .limit(20)
      if (error) throw error
      return data ?? []
    },
    enabled: !!profile?.id && activeTab === 'itineraries',
  })

  const {
    data: publicGuides = [],
    isLoading: guidesLoading,
    isError: guidesError,
    refetch: refetchGuides,
  } = useQuery({
    queryKey: ['profile-guides', profile?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('articles')
        .select('id, title, slug, excerpt, cover_image_url, city, read_time_minutes, published_at')
        .eq('author_id', profile!.id)
        .eq('status', 'published')
        .order('published_at', { ascending: false })
        .limit(20)
      if (error) throw error
      return data ?? []
    },
    enabled: !!profile?.id && activeTab === 'guides',
  })

  if (isLoading) {
    return <PageLoading label="Memuat profil..." />
  }

  if (isError) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <ErrorState
          title="Gagal memuat profil"
          message="Tidak dapat mengambil data profil pengguna."
          onRetry={() => refetch()}
        />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <EmptyState
          icon={<Users size={22} strokeWidth={1.75} />}
          title="Profil tidak ditemukan"
          description={`Pengguna dengan username @${username} tidak terdaftar.`}
          action={
            <Link
              to="/feed"
              className="inline-flex items-center justify-center h-11 px-5 rounded-[16px] bg-primary-600 hover:bg-primary-700 text-white text-sm font-extrabold font-display transition-colors"
            >
              Jelajahi Komunitas
            </Link>
          }
        />
      </div>
    )
  }

  const isOwnProfile = user?.id === profile.id
  const displayName = profile.full_name || `@${profile.username}`

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Crest Dark Slate Profile Hero Banner */}
      <section className="crest-sheet-slate rounded-[32px] sm:rounded-[40px] px-6 sm:px-10 py-10 sm:py-12 shadow-md overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-crest-sky ring-4 ring-paper shadow-md flex items-center justify-center text-ink-900 font-display text-3xl sm:text-4xl font-extrabold overflow-hidden shrink-0">
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={displayName}
                className="w-full h-full object-cover"
              />
            ) : (
              displayName.charAt(0).toUpperCase()
            )}
          </div>

          <div className="shrink-0 self-start sm:self-center">
            {isOwnProfile ? (
              <Link
                to="/account"
                className="inline-flex items-center justify-center h-11 px-5 rounded-[14px] bg-paper hover:bg-field text-sm font-extrabold font-display text-ink-900 shadow-xs transition-colors"
              >
                Edit Profil
              </Link>
            ) : (
              <FollowButton
                targetUserId={profile.id}
                targetUsername={profile.username}
                size="md"
                redirectPath={`/profile/${username}`}
              />
            )}
          </div>
        </div>

        <div className="mt-6 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-cream tracking-tight leading-[1.02]">
              {displayName}
            </h1>
            {profile.category === 'lc' ? (
              <Badge variant="sage">
                <Store size={13} strokeWidth={1.75} />
                <span>Mitra Lokal</span>
                {profile.is_verified && <CheckCircle2 size={13} />}
              </Badge>
            ) : profile.category === 'lg' ? (
              <Badge variant="lavender">
                <Building2 size={13} strokeWidth={1.75} />
                <span>Pemda Terverifikasi</span>
                {profile.is_verified && <CheckCircle2 size={13} />}
              </Badge>
            ) : (
              <Badge variant="sky">
                <Compass size={13} strokeWidth={1.75} />
                <span>Traveler</span>
              </Badge>
            )}
          </div>

          <p className="text-[15px] font-medium text-crest-on-dark">@{profile.username}</p>

          {profile.bio && (
            <p className="text-base text-crest-on-dark leading-relaxed max-w-2xl">
              {profile.bio}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-crest-on-dark pt-2">
            {profile.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={15} strokeWidth={1.75} className="text-crest-sky shrink-0" />
                <span>{profile.location}</span>
              </span>
            )}
            {profile.website && (
              <a
                href={
                  profile.website.startsWith('http')
                    ? profile.website
                    : `https://${profile.website}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-crest-sky-hi hover:text-cream hover:underline"
              >
                <Globe size={15} strokeWidth={1.75} className="shrink-0" />
                <span className="truncate max-w-[220px] sm:max-w-xs">{profile.website}</span>
              </a>
            )}
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="inline-flex items-center gap-2 bg-white/12 text-cream rounded-[14px] px-4 py-2 text-sm">
                <strong className="font-extrabold font-display tabular-nums">
                  {followCounts.followers}
                </strong>
                <span className="text-crest-on-dark">Pengikut</span>
              </span>
              <span className="inline-flex items-center gap-2 bg-white/12 text-cream rounded-[14px] px-4 py-2 text-sm">
                <strong className="font-extrabold font-display tabular-nums">
                  {followCounts.following}
                </strong>
                <span className="text-crest-on-dark">Mengikuti</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Accessible Pill Tabs */}
      <Tabs
        tabs={PROFILE_TABS}
        value={activeTab}
        onChange={setActiveTab}
        variant="pill"
        ariaLabel="Konten profil"
      />

      {/* Tab Content */}
      {activeTab === 'posts' && (
        <div className="space-y-4">
          {postsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : postsError ? (
            <ErrorState
              title="Gagal memuat postingan"
              message="Terjadi kendala saat mengambil daftar postingan pengguna."
              onRetry={() => refetchPosts()}
            />
          ) : publicPosts.length === 0 ? (
            <EmptyState
              icon={<MessageSquare size={20} strokeWidth={1.75} />}
              title="Belum ada postingan"
              description="Pengguna ini belum membagikan cerita di feed komunitas."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {publicPosts.map((post) => (
                <Link key={post.id} to={`/feed/${post.id}`} className="block group">
                  <Card
                    padding="none"
                    hoverable
                    className="overflow-hidden h-full flex flex-col rounded-3xl"
                  >
                    {post.image_urls?.[0] && (
                      <div className="aspect-[16/10] w-full bg-surface-subtle overflow-hidden">
                        <img
                          src={post.image_urls[0]}
                          alt={post.content}
                          referrerPolicy="no-referrer"
                          onError={handleImageError}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      </div>
                    )}
                    <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                      <p className="text-sm text-ink-800 line-clamp-3 leading-relaxed">
                        {post.content}
                      </p>
                      <div className="flex items-center justify-between text-[13px] text-ink-500 pt-3 border-t border-divider tabular-nums">
                        <span>{post.city || 'Indonesia'}</span>
                        <span>
                          {post.like_count} suka • {post.comment_count} komentar
                        </span>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'itineraries' && (
        <div>
          {itinerariesLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : itinerariesError ? (
            <ErrorState
              title="Gagal memuat itinerary"
              message="Terjadi kendala saat mengambil itinerary publik."
              onRetry={() => refetchItineraries()}
            />
          ) : publicItineraries.length === 0 ? (
            <EmptyState
              icon={<Route size={20} strokeWidth={1.75} />}
              title="Belum ada itinerary publik"
              description="Itinerary yang dibagikan secara publik oleh pengguna ini akan tampil di sini."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {publicItineraries.map((trip) => (
                <Link key={trip.id} to={`/itinerary/${trip.id}`} className="block group">
                  <Card
                    padding="none"
                    hoverable
                    className="overflow-hidden rounded-3xl"
                  >
                    <div className="aspect-[16/10] w-full bg-surface-subtle overflow-hidden">
                      <img
                        src={trip.cover_image_url || DEFAULT_IMAGE_FALLBACK}
                        alt={trip.title}
                        referrerPolicy="no-referrer"
                        onError={handleImageError}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    </div>
                    <div className="p-4 sm:p-5">
                      <h3 className="font-display text-base font-semibold text-ink-900 group-hover:text-primary-700 transition-colors line-clamp-1">
                        {trip.title}
                      </h3>
                      <p className="text-[13px] text-ink-500 mt-1.5 tabular-nums">
                        {trip.city} • {trip.duration_days || 1} Hari
                      </p>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'guides' && (
        <div>
          {guidesLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : guidesError ? (
            <ErrorState
              title="Gagal memuat panduan"
              message="Terjadi kendala saat mengambil panduan terbit."
              onRetry={() => refetchGuides()}
            />
          ) : publicGuides.length === 0 ? (
            <EmptyState
              icon={<BookOpen size={20} strokeWidth={1.75} />}
              title="Belum ada panduan terbit"
              description="Panduan perjalanan yang ditulis pengguna ini akan tampil di sini."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {publicGuides.map((guide) => (
                <Link key={guide.id} to={`/guides/${guide.slug}`} className="block group">
                  <Card
                    padding="none"
                    hoverable
                    className="overflow-hidden rounded-3xl"
                  >
                    <div className="aspect-[16/10] w-full bg-surface-subtle overflow-hidden">
                      <img
                        src={guide.cover_image_url || DEFAULT_IMAGE_FALLBACK}
                        alt={guide.title}
                        referrerPolicy="no-referrer"
                        onError={handleImageError}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    </div>
                    <div className="p-4 sm:p-5">
                      <h3 className="font-display text-base font-semibold text-ink-900 group-hover:text-primary-700 transition-colors line-clamp-2">
                        {guide.title}
                      </h3>
                      <p className="text-[13px] text-ink-500 mt-1.5 tabular-nums">
                        {guide.city || 'Indonesia'} • {guide.read_time_minutes ?? 3} mnt baca
                      </p>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
