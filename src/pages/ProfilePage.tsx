import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  BookOpen,
  Building2,
  CheckCircle2,
  Globe,
  MapPin,
  MessageSquare,
  Route,
  Store,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react'
import {
  checkIsFollowing,
  fetchFollowCounts,
  fetchProfileByUsername,
  toggleFollow,
} from '@/lib/api/social'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/features/auth/useAuth'
import { handleImageError, DEFAULT_IMAGE_FALLBACK } from '@/lib/imageFallback'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  PageLoading,
  useToast,
} from '@/components/ui'

type ProfileTab = 'posts' | 'itineraries' | 'guides'

export function ProfilePage() {
  const { username = '' } = useParams<{ username: string }>()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuth()
  const queryClient = useQueryClient()
  const { toast } = useToast()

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

  const { data: isFollowing = false } = useQuery({
    queryKey: ['is-following', profile?.id],
    queryFn: () => checkIsFollowing(profile!.id),
    enabled: isAuthenticated && !!profile?.id && user?.id !== profile.id,
  })

  const { data: publicPosts = [] } = useQuery({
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

  const { data: publicItineraries = [] } = useQuery({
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

  const { data: publicGuides = [] } = useQuery({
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

  const followMutation = useMutation({
    mutationFn: () => toggleFollow(profile!.id),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['is-following', profile?.id] })
      queryClient.invalidateQueries({ queryKey: ['follow-counts', profile?.id] })
      toast.success(
        res.following
          ? `Mulai mengikuti @${profile?.username}.`
          : `Berhenti mengikuti @${profile?.username}.`
      )
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal memperbarui status ikuti.')
    },
  })

  const handleFollowClick = () => {
    if (!isAuthenticated) {
      toast.info('Masuk terlebih dahulu untuk mengikuti pengguna ini.')
      navigate(`/auth?redirect=${encodeURIComponent(`/profile/${username}`)}`)
      return
    }
    followMutation.mutate()
  }

  if (isLoading) {
    return <PageLoading label="Memuat profil..." />
  }

  if (isError) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <EmptyState
          icon={<Users size={22} strokeWidth={1.75} />}
          title="Profil tidak ditemukan"
          description={`Pengguna dengan username @${username} tidak terdaftar.`}
          action={
            <Link
              to="/feed"
              className="inline-flex items-center justify-center h-10 px-4 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors"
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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Profile Header Card */}
      <Card padding="lg">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start gap-5 min-w-0">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-primary-50 border border-primary-200 flex items-center justify-center text-primary-700 text-2xl font-semibold overflow-hidden shrink-0">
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

            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-stone-900 tracking-tight">
                  {displayName}
                </h1>
                {profile.category === 'lc' && (
                  <Badge variant="accent">
                    <Store size={12} strokeWidth={1.75} />
                    <span>Mitra Lokal</span>
                    {profile.is_verified && <CheckCircle2 size={12} />}
                  </Badge>
                )}
                {profile.category === 'lg' && (
                  <Badge variant="primary">
                    <Building2 size={12} strokeWidth={1.75} />
                    <span>Pemda Terverifikasi</span>
                    {profile.is_verified && <CheckCircle2 size={12} />}
                  </Badge>
                )}
              </div>

              <p className="text-sm text-stone-500">@{profile.username}</p>

              {profile.bio && (
                <p className="text-sm text-stone-700 leading-relaxed max-w-xl">
                  {profile.bio}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-stone-500 pt-1">
                {profile.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={13} strokeWidth={1.75} className="text-primary-600" />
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
                    className="inline-flex items-center gap-1 text-primary-600 hover:underline"
                  >
                    <Globe size={13} strokeWidth={1.75} />
                    <span>{profile.website}</span>
                  </a>
                )}
                <span>
                  <strong className="text-stone-900">{followCounts.followers}</strong> Pengikut
                </span>
                <span>
                  <strong className="text-stone-900">{followCounts.following}</strong> Mengikuti
                </span>
              </div>
            </div>
          </div>

          <div className="shrink-0">
            {isOwnProfile ? (
              <Link
                to="/account"
                className="inline-flex items-center justify-center h-10 px-4 rounded-xl bg-white hover:bg-stone-100 border border-stone-300 text-sm font-semibold text-stone-900 transition-colors"
              >
                Edit Profil
              </Link>
            ) : (
              <Button
                variant={isFollowing ? 'outline' : 'primary'}
                isLoading={followMutation.isPending}
                onClick={handleFollowClick}
                leftIcon={
                  isFollowing ? (
                    <UserCheck size={16} strokeWidth={1.75} />
                  ) : (
                    <UserPlus size={16} strokeWidth={1.75} />
                  )
                }
              >
                {isFollowing ? 'Mengikuti' : 'Ikuti'}
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="border-b border-stone-200 flex items-center gap-2">
        {(
          [
            { id: 'posts', label: 'Postingan' },
            { id: 'itineraries', label: 'Itinerary Publik' },
            { id: 'guides', label: 'Panduan' },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                active
                  ? 'border-primary-600 text-primary-700'
                  : 'border-transparent text-stone-500 hover:text-stone-900'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'posts' && (
        <div className="space-y-4">
          {publicPosts.length === 0 ? (
            <EmptyState
              icon={<MessageSquare size={20} strokeWidth={1.75} />}
              title="Belum ada postingan"
              description="Pengguna ini belum membagikan cerita di feed komunitas."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {publicPosts.map((post) => (
                <Link key={post.id} to={`/feed/${post.id}`} className="block group">
                  <Card padding="none" hoverable className="overflow-hidden h-full flex flex-col">
                    {post.image_urls?.[0] && (
                      <div className="aspect-[16/10] w-full bg-stone-100 overflow-hidden">
                        <img
                          src={post.image_urls[0]}
                          alt={post.content}
                          referrerPolicy="no-referrer"
                          onError={handleImageError}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                      <p className="text-sm text-stone-800 line-clamp-3">{post.content}</p>
                      <div className="flex items-center justify-between text-xs text-stone-500 pt-2 border-t border-stone-100">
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
          {publicItineraries.length === 0 ? (
            <EmptyState
              icon={<Route size={20} strokeWidth={1.75} />}
              title="Belum ada itinerary publik"
              description="Itinerary yang dibagikan secara publik oleh pengguna ini akan tampil di sini."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {publicItineraries.map((trip) => (
                <Link key={trip.id} to={`/itinerary/${trip.id}`} className="block group">
                  <Card padding="none" hoverable className="overflow-hidden">
                    <div className="aspect-[16/10] w-full bg-stone-100 overflow-hidden">
                      <img
                        src={trip.cover_image_url || DEFAULT_IMAGE_FALLBACK}
                        alt={trip.title}
                        referrerPolicy="no-referrer"
                        onError={handleImageError}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="text-base font-semibold text-stone-900 group-hover:text-primary-700 transition-colors">
                        {trip.title}
                      </h3>
                      <p className="text-xs text-stone-500 mt-1">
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
          {publicGuides.length === 0 ? (
            <EmptyState
              icon={<BookOpen size={20} strokeWidth={1.75} />}
              title="Belum ada panduan terbit"
              description="Panduan perjalanan yang ditulis pengguna ini akan tampil di sini."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {publicGuides.map((guide) => (
                <Link key={guide.id} to={`/guides/${guide.slug}`} className="block group">
                  <Card padding="none" hoverable className="overflow-hidden">
                    <div className="aspect-[16/10] w-full bg-stone-100 overflow-hidden">
                      <img
                        src={guide.cover_image_url || DEFAULT_IMAGE_FALLBACK}
                        alt={guide.title}
                        referrerPolicy="no-referrer"
                        onError={handleImageError}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-display text-base font-semibold text-stone-900 group-hover:text-primary-700 transition-colors line-clamp-2">
                        {guide.title}
                      </h3>
                      <p className="text-xs text-stone-500 mt-1">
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
