import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Heart,
  MapPin,
  MessageCircle,
  Send,
  Share2,
  Trash2,
} from 'lucide-react'
import {
  addArticleComment,
  checkIsArticleLiked,
  deleteArticleComment,
  fetchArticleBySlug,
  fetchArticleComments,
  toggleArticleLike,
} from '@/lib/api/articles'
import { useAuth } from '@/features/auth/useAuth'
import { sanitizeArticleHtml, validateEmbedUrl } from '@/lib/sanitize'
import { handleImageError, DEFAULT_IMAGE_FALLBACK } from '@/lib/imageFallback'
import { EmbeddedItineraryCard } from '@/features/articles/EmbeddedItineraryCard'
import type { ContentBlock } from '@/types/article'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  PageLoading,
  useToast,
} from '@/components/ui'

function renderContentBlock(block: ContentBlock) {
  switch (block.type) {
    case 'heading': {
      const cleanHtml = sanitizeArticleHtml(block.text ?? '')
      if (block.level === 2 || !block.level) {
        return (
          <h2
            key={block.id}
            className="font-display text-2xl font-bold text-ink-900 mt-10 mb-3 tracking-tight"
            dangerouslySetInnerHTML={{ __html: cleanHtml }}
          />
        )
      }
      return (
        <h3
          key={block.id}
          className="font-display text-xl font-semibold text-ink-900 mt-7 mb-2"
          dangerouslySetInnerHTML={{ __html: cleanHtml }}
        />
      )
    }

    case 'paragraph': {
      const cleanHtml = sanitizeArticleHtml(
        (block.text ?? '').replace(/\n/g, '<br />')
      )
      return (
        <div
          key={block.id}
          className="text-base sm:text-[17px] text-ink-700 leading-[1.78] space-y-4 max-w-[68ch]"
          dangerouslySetInnerHTML={{ __html: cleanHtml }}
        />
      )
    }

    case 'quote': {
      const cleanHtml = sanitizeArticleHtml(block.text ?? '')
      return (
        <blockquote
          key={block.id}
          className="my-7 bg-pastel-sky/45 border border-pastel-sky-border rounded-2xl p-5 italic text-ink-800 leading-relaxed max-w-[68ch]"
          dangerouslySetInnerHTML={{ __html: cleanHtml }}
        />
      )
    }

    case 'image':
      if (!block.image_url) return null
      return (
        <figure key={block.id} className="my-8 space-y-2.5">
          <img
            src={block.image_url}
            alt={block.image_alt || block.caption || 'Foto panduan'}
            referrerPolicy="no-referrer"
            onError={handleImageError}
            className="w-full rounded-3xl border border-ink-200/80 object-cover max-h-[480px] shadow-xs"
          />
          {block.caption && (
            <figcaption className="text-xs text-ink-500 text-center">
              {block.caption}
            </figcaption>
          )}
        </figure>
      )

    case 'embed_itinerary':
      if (!block.itinerary_id) return null
      return (
        <EmbeddedItineraryCard
          key={block.id}
          itineraryId={block.itinerary_id}
          fallbackCaption={block.caption}
        />
      )

    case 'embed_video': {
      const validUrl = block.embed_url ? validateEmbedUrl(block.embed_url) : null
      if (!validUrl) return null
      return (
        <div
          key={block.id}
          className="my-7 p-4 rounded-2xl bg-surface-cream border border-ink-200/80 flex items-center justify-between gap-3"
        >
          <span className="text-sm font-medium text-ink-700 truncate">
            Tautan video: {validUrl}
          </span>
          <a
            href={validUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-8 px-3.5 rounded-full bg-pastel-sky border border-pastel-sky-border text-pastel-sky-ink text-xs font-semibold font-ui-round inline-flex items-center shrink-0 hover:bg-primary-100 transition-colors"
          >
            Buka Video
          </a>
        </div>
      )
    }

    case 'divider':
      return <hr key={block.id} className="my-9 border-ink-200/80" />

    default:
      return null
  }
}

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuth()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const [commentBody, setCommentBody] = useState('')

  const {
    data: article,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['article', slug],
    queryFn: () => fetchArticleBySlug(slug!),
    enabled: !!slug,
  })

  const { data: isLiked = false } = useQuery({
    queryKey: ['article-liked', article?.id],
    queryFn: () => checkIsArticleLiked(article!.id),
    enabled: isAuthenticated && !!article?.id,
  })

  const { data: comments = [] } = useQuery({
    queryKey: ['article-comments', article?.id],
    queryFn: () => fetchArticleComments(article!.id),
    enabled: !!article?.id,
  })

  const likeMutation = useMutation({
    mutationFn: () => toggleArticleLike(article!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['article-liked', article?.id] })
      queryClient.invalidateQueries({ queryKey: ['article', slug] })
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal memperbarui suka.')
    },
  })

  const commentMutation = useMutation({
    mutationFn: (body: string) => addArticleComment(article!.id, body),
    onSuccess: () => {
      setCommentBody('')
      queryClient.invalidateQueries({ queryKey: ['article-comments', article?.id] })
      queryClient.invalidateQueries({ queryKey: ['article', slug] })
      toast.success('Komentar ditambahkan.')
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal mengirim komentar.')
    },
  })

  const deleteCommentMutation = useMutation({
    mutationFn: deleteArticleComment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['article-comments', article?.id] })
      queryClient.invalidateQueries({ queryKey: ['article', slug] })
      toast.success('Komentar dihapus.')
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal menghapus komentar.')
    },
  })

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast.success('Tautan panduan disalin.')
    } catch {
      toast.info('Salin tautan dari bilah alamat browser.')
    }
  }

  const handleLikeClick = () => {
    if (!isAuthenticated) {
      toast.info('Masuk untuk menyukai panduan ini.')
      navigate(`/auth?redirect=${encodeURIComponent(`/guides/${slug ?? ''}`)}`)
      return
    }
    likeMutation.mutate()
  }

  if (isLoading) {
    return <PageLoading label="Memuat panduan..." />
  }

  if (isError) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <ErrorState
          title="Gagal memuat panduan"
          message="Terjadi kendala saat mengambil isi panduan perjalanan."
          onRetry={() => refetch()}
        />
      </div>
    )
  }

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <EmptyState
          icon={<BookOpen size={22} strokeWidth={1.75} />}
          title="Panduan tidak ditemukan"
          description="Panduan yang Anda cari mungkin belum terbit atau sudah dihapus."
          action={
            <Link
              to="/guides"
              className="inline-flex items-center justify-center h-10 px-5 rounded-full bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold font-ui-round shadow-xs transition-colors"
            >
              Kembali ke Panduan
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-9">
      {/* Back link */}
      <Link
        to="/guides"
        className="inline-flex items-center gap-1.5 text-sm font-medium font-ui-round text-ink-600 hover:text-ink-900 transition-colors"
      >
        <ArrowLeft size={16} strokeWidth={1.85} />
        <span>Semua Panduan</span>
      </Link>

      {/* Editorial Header */}
      <header className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          {article.city && (
            <Badge variant="sky">
              <MapPin size={12} strokeWidth={1.85} />
              <span>{article.city}</span>
            </Badge>
          )}
          {article.tags.map((tag) => (
            <Badge key={tag.id} variant="lavender">
              {tag.name}
            </Badge>
          ))}
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink-900 leading-[1.18]">
          {article.title}
        </h1>

        {article.excerpt && (
          <p className="text-base sm:text-lg text-ink-600 leading-relaxed max-w-[68ch]">
            {article.excerpt}
          </p>
        )}

        {/* Author Pill Card */}
        <div className="bg-surface-cream border border-ink-200/75 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-pastel-sky text-pastel-sky-ink border border-pastel-sky-border flex items-center justify-center font-semibold text-sm overflow-hidden shrink-0">
              {article.author_avatar ? (
                <img
                  src={article.author_avatar}
                  alt={article.author_name || 'Penulis'}
                  className="w-full h-full object-cover"
                />
              ) : (
                (article.author_name || 'T').charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-ink-900">
                {article.author_name || 'Traveler KotaU'}
              </p>
              <p className="text-xs text-ink-500 flex flex-wrap items-center gap-2">
                <span>
                  {new Date(article.published_at || article.created_at).toLocaleDateString(
                    'id-ID',
                    { day: 'numeric', month: 'long', year: 'numeric' }
                  )}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock size={12} strokeWidth={1.85} />
                  <span>{article.read_time_minutes ?? 3} menit baca</span>
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLikeClick}
              disabled={likeMutation.isPending}
              aria-pressed={isLiked}
              className={`h-9 px-3.5 rounded-full border text-xs font-semibold font-ui-round inline-flex items-center gap-1.5 transition-all active:scale-[0.97] cursor-pointer tabular-nums ${
                isLiked
                  ? 'bg-pastel-blush border-pastel-blush-border text-pastel-blush-ink shadow-xs'
                  : 'bg-surface-card border-ink-200/80 hover:bg-pastel-blush/50 hover:border-pastel-blush-border text-ink-700'
              }`}
            >
              <Heart
                size={14}
                strokeWidth={1.9}
                className={isLiked ? 'fill-current' : ''}
                aria-hidden="true"
              />
              <span>{article.like_count}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="h-9 px-3.5 rounded-full border border-ink-200/80 bg-surface-card hover:bg-surface-subtle text-ink-700 text-xs font-semibold font-ui-round inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Share2 size={14} strokeWidth={1.85} />
              <span>Bagikan</span>
            </button>
          </div>
        </div>
      </header>

      {/* Cover Image */}
      {article.cover_image_url && (
        <div className="aspect-[16/9] w-full rounded-3xl overflow-hidden border border-ink-200/80 shadow-sm bg-surface-subtle">
          <img
            src={article.cover_image_url || DEFAULT_IMAGE_FALLBACK}
            alt={article.title}
            referrerPolicy="no-referrer"
            onError={handleImageError}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Article Body Blocks */}
      <div className="space-y-6">
        {article.content.length > 0 ? (
          article.content.map((block) => renderContentBlock(block))
        ) : (
          <p className="text-sm text-ink-500 italic">
            Panduan ini belum memiliki konten tambahan.
          </p>
        )}
      </div>

      {/* Comments Section */}
      <section className="pt-8 border-t border-ink-200/80 space-y-5">
        <h2 className="font-display text-lg font-bold text-ink-900 flex items-center gap-2">
          <MessageCircle size={18} strokeWidth={1.85} className="text-primary-600" />
          <span className="tabular-nums">Komentar ({comments.length})</span>
        </h2>

        {isAuthenticated ? (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!commentBody.trim()) return
              commentMutation.mutate(commentBody)
            }}
            className="flex gap-2.5"
          >
            <input
              type="text"
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              placeholder="Tulis tanggapan atau pertanyaanmu..."
              aria-label="Tulis komentar"
              className="flex-1 h-10 rounded-full bg-surface-card border border-ink-200/80 px-4 text-sm text-ink-900 placeholder:text-ink-400 shadow-xs transition-all focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/12"
            />
            <Button
              type="submit"
              pill
              variant="primary"
              isLoading={commentMutation.isPending}
              disabled={!commentBody.trim()}
              leftIcon={<Send size={14} strokeWidth={1.85} />}
            >
              Kirim
            </Button>
          </form>
        ) : (
          <Card tone="sky" padding="sm" className="flex items-center justify-between gap-3">
            <p className="text-xs text-ink-700">
              Masuk ke akunmu untuk ikut berdiskusi di panduan ini.
            </p>
            <Link
              to={`/auth?redirect=${encodeURIComponent(`/guides/${article.slug}`)}`}
              className="h-8 px-3.5 rounded-full bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold font-ui-round inline-flex items-center shrink-0 transition-colors"
            >
              Masuk
            </Link>
          </Card>
        )}

        <div className="space-y-3">
          {comments.length === 0 ? (
            <p className="text-sm text-ink-500">
              Belum ada komentar. Jadilah yang pertama memberi tanggapan.
            </p>
          ) : (
            comments.map((comment) => (
              <div
                key={comment.id}
                className="p-4 rounded-2xl bg-surface-cream border border-ink-200/75 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-full bg-pastel-sky border border-pastel-sky-border text-pastel-sky-ink text-xs font-semibold flex items-center justify-center overflow-hidden shrink-0">
                      {comment.author_avatar ? (
                        <img
                          src={comment.author_avatar}
                          alt={comment.author_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        comment.author_name.charAt(0).toUpperCase()
                      )}
                    </div>
                    <span className="text-xs font-semibold text-ink-900 truncate">
                      {comment.author_name}
                    </span>
                    <span className="text-xs text-ink-400 shrink-0">
                      {new Date(comment.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </span>
                  </div>

                  {user?.id === comment.author_id && (
                    <button
                      type="button"
                      onClick={() => deleteCommentMutation.mutate(comment.id)}
                      className="p-1.5 rounded-full text-ink-400 hover:text-error hover:bg-pastel-blush cursor-pointer transition-colors shrink-0"
                      aria-label="Hapus komentar"
                    >
                      <Trash2 size={14} strokeWidth={1.85} />
                    </button>
                  )}
                </div>

                <p className="text-sm text-ink-700 leading-relaxed pl-9.5">{comment.body}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </article>
  )
}
