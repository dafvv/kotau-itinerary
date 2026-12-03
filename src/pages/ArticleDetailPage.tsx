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
  Route,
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
            className="font-display text-2xl font-semibold text-stone-900 mt-8 mb-3"
            dangerouslySetInnerHTML={{ __html: cleanHtml }}
          />
        )
      }
      return (
        <h3
          key={block.id}
          className="text-xl font-semibold text-stone-900 mt-6 mb-2"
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
          className="text-base text-stone-700 leading-relaxed space-y-3"
          dangerouslySetInnerHTML={{ __html: cleanHtml }}
        />
      )
    }

    case 'quote': {
      const cleanHtml = sanitizeArticleHtml(block.text ?? '')
      return (
        <blockquote
          key={block.id}
          className="my-6 pl-4 border-l-4 border-primary-500 italic text-stone-700 bg-primary-50/40 py-3 pr-4 rounded-r-xl"
          dangerouslySetInnerHTML={{ __html: cleanHtml }}
        />
      )
    }

    case 'image':
      if (!block.image_url) return null
      return (
        <figure key={block.id} className="my-6 space-y-2">
          <img
            src={block.image_url}
            alt={block.image_alt || block.caption || 'Foto panduan'}
            referrerPolicy="no-referrer"
            onError={handleImageError}
            className="w-full rounded-2xl border border-stone-200 object-cover max-h-[460px]"
          />
          {block.caption && (
            <figcaption className="text-xs text-stone-500 text-center">
              {block.caption}
            </figcaption>
          )}
        </figure>
      )

    case 'embed_itinerary':
      if (!block.itinerary_id) return null
      return (
        <div
          key={block.id}
          className="my-6 p-4 rounded-2xl bg-primary-50 border border-primary-200 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white text-primary-700 border border-primary-200 flex items-center justify-center shrink-0">
              <Route size={18} strokeWidth={1.75} />
            </div>
            <div>
              <p className="text-xs font-medium text-primary-800">Rute Terkait</p>
              <p className="text-sm font-semibold text-stone-900">
                {block.caption || 'Lihat Itinerary Perjalanan'}
              </p>
            </div>
          </div>
          <Link
            to={`/itinerary/${block.itinerary_id}`}
            className="inline-flex items-center justify-center h-9 px-3.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold transition-colors shrink-0"
          >
            Buka Rute
          </Link>
        </div>
      )

    case 'embed_video': {
      const validUrl = block.embed_url ? validateEmbedUrl(block.embed_url) : null
      if (!validUrl) return null
      return (
        <div
          key={block.id}
          className="my-6 p-4 rounded-2xl bg-surface-subtle border border-stone-200 flex items-center justify-between gap-3"
        >
          <span className="text-sm font-medium text-stone-700 truncate">
            Tautan video: {validUrl}
          </span>
          <a
            href={validUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-primary-600 hover:underline shrink-0"
          >
            Buka Video
          </a>
        </div>
      )
    }

    case 'divider':
      return <hr key={block.id} className="my-8 border-stone-200" />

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
              className="inline-flex items-center justify-center h-10 px-4 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors"
            >
              Kembali ke Panduan
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Back link */}
      <Link
        to="/guides"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors"
      >
        <ArrowLeft size={16} strokeWidth={1.75} />
        <span>Semua Panduan</span>
      </Link>

      {/* Editorial Header */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {article.tags.map((tag) => (
            <Badge key={tag.id} variant="primary">
              {tag.name}
            </Badge>
          ))}
          {article.city && (
            <Badge variant="default">
              <MapPin size={12} strokeWidth={1.75} />
              <span>{article.city}</span>
            </Badge>
          )}
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-stone-900 leading-[1.18] tracking-tight">
          {article.title}
        </h1>

        {article.excerpt && (
          <p className="text-base text-stone-600 leading-relaxed">{article.excerpt}</p>
        )}

        {/* Author & Meta Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-stone-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-50 text-primary-700 border border-primary-200 flex items-center justify-center font-semibold text-sm overflow-hidden shrink-0">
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
              <p className="text-sm font-semibold text-stone-900">
                {article.author_name || 'Traveler KotaU'}
              </p>
              <p className="text-xs text-stone-500 flex items-center gap-2">
                <span>
                  {new Date(article.published_at || article.created_at).toLocaleDateString(
                    'id-ID',
                    { day: 'numeric', month: 'long', year: 'numeric' }
                  )}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Clock size={12} strokeWidth={1.75} />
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
              className={`h-9 px-3.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                isLiked
                  ? 'bg-accent-50 border-accent-200 text-accent-600'
                  : 'bg-white border-stone-200 hover:bg-stone-100 text-stone-700'
              }`}
            >
              <Heart
                size={14}
                strokeWidth={1.75}
                className={isLiked ? 'fill-accent-500 text-accent-500' : ''}
              />
              <span>{article.like_count}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="h-9 px-3.5 rounded-full border border-stone-200 bg-white hover:bg-stone-100 text-stone-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Share2 size={14} strokeWidth={1.75} />
              <span>Bagikan</span>
            </button>
          </div>
        </div>
      </header>

      {/* Cover Image */}
      {article.cover_image_url && (
        <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden border border-stone-200 shadow-sm bg-stone-100">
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
      <div className="space-y-5">
        {article.content.length > 0 ? (
          article.content.map((block) => renderContentBlock(block))
        ) : (
          <p className="text-sm text-stone-500 italic">
            Panduan ini belum memiliki konten tambahan.
          </p>
        )}
      </div>

      {/* Comments Section */}
      <section className="pt-8 border-t border-stone-200 space-y-5">
        <h2 className="text-lg font-semibold text-stone-900 flex items-center gap-2">
          <MessageCircle size={18} strokeWidth={1.75} className="text-primary-600" />
          <span>Komentar ({comments.length})</span>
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
              className="flex-1 h-10 rounded-xl bg-white border border-stone-300 px-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/15"
            />
            <Button
              type="submit"
              variant="primary"
              isLoading={commentMutation.isPending}
              disabled={!commentBody.trim()}
              leftIcon={<Send size={14} strokeWidth={1.75} />}
            >
              Kirim
            </Button>
          </form>
        ) : (
          <Card padding="sm" className="bg-surface-subtle flex items-center justify-between gap-3">
            <p className="text-xs text-stone-600">
              Masuk ke akunmu untuk ikut berdiskusi di panduan ini.
            </p>
            <Link
              to={`/auth?redirect=${encodeURIComponent(`/guides/${article.slug}`)}`}
              className="text-xs font-semibold text-primary-600 hover:underline shrink-0"
            >
              Masuk
            </Link>
          </Card>
        )}

        <div className="space-y-3">
          {comments.length === 0 ? (
            <p className="text-sm text-stone-500">
              Belum ada komentar. Jadilah yang pertama memberi tanggapan.
            </p>
          ) : (
            comments.map((comment) => (
              <Card key={comment.id} padding="sm" className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-primary-50 text-primary-700 text-xs font-semibold flex items-center justify-center overflow-hidden">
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
                    <span className="text-xs font-semibold text-stone-900">
                      {comment.author_name}
                    </span>
                    <span className="text-xs text-stone-400">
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
                      className="text-stone-400 hover:text-error p-1 cursor-pointer transition-colors"
                      aria-label="Hapus komentar"
                    >
                      <Trash2 size={14} strokeWidth={1.75} />
                    </button>
                  )}
                </div>

                <p className="text-sm text-stone-700 pl-9">{comment.body}</p>
              </Card>
            ))
          )}
        </div>
      </section>
    </article>
  )
}
