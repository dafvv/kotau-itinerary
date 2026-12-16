import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Upload } from 'lucide-react'
import { createArticle, fetchArticleTags } from '@/lib/api/articles'
import { fetchUserItineraries } from '@/lib/api/itinerary'
import { uploadImageToSupabase } from '@/lib/api/storage'
import type { ArticleStatus, ContentBlock, CreateArticlePayload } from '@/types/article'
import { Button, Card, Input, useToast } from '@/components/ui'

export function WriteArticlePage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const [title, setTitle] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [content, setContent] = useState('')
  const [coverImageUrl, setCoverImageUrl] = useState('')
  const [city, setCity] = useState('Yogyakarta')
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([])
  const [selectedItineraryId, setSelectedItineraryId] = useState('')
  const [status, setStatus] = useState<ArticleStatus>('published')
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { data: tags = [] } = useQuery({
    queryKey: ['article-tags'],
    queryFn: fetchArticleTags,
    staleTime: 1000 * 60 * 10,
  })

  const { data: userItineraries = [] } = useQuery({
    queryKey: ['itineraries'],
    queryFn: fetchUserItineraries,
  })

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const cdnUrl = await uploadImageToSupabase(file, 'article-images')
      setCoverImageUrl(cdnUrl)
      toast.success('Gambar sampul berhasil diunggah.')
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Gagal mengunggah gambar sampul.'
      )
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const toggleTag = (tagId: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    )
  }

  const mutation = useMutation({
    mutationFn: (payload: CreateArticlePayload) => createArticle(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['articles'] })
      toast.success(
        created.status === 'published'
          ? 'Panduan berhasil diterbitkan.'
          : 'Draf panduan tersimpan.'
      )
      navigate(`/guides/${created.slug}`, { replace: true })
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal menerbitkan panduan.')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const paragraphs = content
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean)

    const blocks: ContentBlock[] = paragraphs.map((text, idx) => ({
      id: `b-${idx + 1}`,
      type: 'paragraph',
      text,
    }))

    if (selectedItineraryId) {
      const selectedTrip = userItineraries.find((it) => it.id === selectedItineraryId)
      blocks.push({
        id: 'b-itinerary',
        type: 'embed_itinerary',
        itinerary_id: selectedItineraryId,
        caption: selectedTrip?.title || 'Lihat Itinerary Perjalanan',
      })
    }

    const payload: CreateArticlePayload = {
      title,
      excerpt: excerpt.trim() || null,
      content: blocks,
      cover_image_url: coverImageUrl.trim() || null,
      status,
      city: city.trim() || null,
      cities: city.trim() ? [city.trim()] : [],
      tag_ids: selectedTagIds,
    }

    mutation.mutate(payload)
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/guides"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors"
        >
          <ArrowLeft size={16} strokeWidth={1.75} />
          <span>Kembali ke Panduan</span>
        </Link>
      </div>

      <div>
        <h1 className="font-display text-3xl font-semibold text-stone-900 tracking-tight">
          Tulis Panduan Perjalanan
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Bagikan rute kota, tips transportasi, atau rekomendasi kuliner lokal untuk komunitas.
        </p>
      </div>

      <Card padding="lg">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Cover Image */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-stone-700">
                Gambar sampul (opsional)
              </label>
              <span className="text-[11px] text-primary-700 bg-primary-50 px-2 py-0.5 rounded-full">
                Kompresi otomatis WebP
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={isUploading}
                leftIcon={<Upload size={14} strokeWidth={1.75} />}
                onClick={() => fileInputRef.current?.click()}
              >
                Unggah Foto
              </Button>
              <input
                type="url"
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                placeholder="Atau tempel URL gambar..."
                className="flex-1 h-9 rounded-xl bg-white border border-stone-300 px-3 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-primary-600"
              />
            </div>

            {coverImageUrl && (
              <div className="aspect-[16/9] w-full rounded-xl overflow-hidden border border-stone-200 bg-stone-100">
                <img
                  src={coverImageUrl}
                  alt="Pratinjau sampul"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          <Input
            id="guide-title"
            label="Judul panduan"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="cth: 3 Hari Menyusuri Kuliner & Sejarah Yogyakarta"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="guide-city"
              label="Kota / Wilayah"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="cth: Yogyakarta"
            />

            <div>
              <label
                htmlFor="guide-status"
                className="text-xs font-medium text-stone-700 mb-1.5 block"
              >
                Status publikasi
              </label>
              <select
                id="guide-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ArticleStatus)}
                className="w-full h-10 rounded-xl bg-white border border-stone-300 px-3.5 text-sm text-stone-900 focus:outline-none focus:border-primary-600 cursor-pointer"
              >
                <option value="published">Terbitkan langsung</option>
                <option value="draft">Simpan sebagai draf</option>
              </select>
            </div>
          </div>

          {tags.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-stone-700 block">
                Topik panduan
              </label>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => {
                  const selected = selectedTagIds.includes(tag.id)
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleTag(tag.id)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-primary-600 text-white border-primary-600'
                          : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      {tag.name}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {userItineraries.length > 0 && (
            <div>
              <label
                htmlFor="guide-itinerary"
                className="text-xs font-medium text-stone-700 mb-1.5 block"
              >
                Sematkan Itinerary (opsional)
              </label>
              <select
                id="guide-itinerary"
                value={selectedItineraryId}
                onChange={(e) => setSelectedItineraryId(e.target.value)}
                className="w-full h-10 rounded-xl bg-white border border-stone-300 px-3.5 text-sm text-stone-900 focus:outline-none focus:border-primary-600 cursor-pointer"
              >
                <option value="">Tidak ada itinerary tersemat</option>
                {userItineraries.map((trip) => (
                  <option key={trip.id} value={trip.id}>
                    {trip.title} ({trip.city} • {trip.days.length} Hari)
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label
              htmlFor="guide-excerpt"
              className="text-xs font-medium text-stone-700 mb-1.5 block"
            >
              Ringkasan singkat
            </label>
            <textarea
              id="guide-excerpt"
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Ringkasan 1–2 kalimat tentang isi panduan ini..."
              className="w-full rounded-xl bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/15 resize-none"
            />
          </div>

          <div>
            <label
              htmlFor="guide-content"
              className="text-xs font-medium text-stone-700 mb-1.5 block"
            >
              Isi panduan
            </label>
            <textarea
              id="guide-content"
              required
              rows={10}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Tulis cerita dan tips perjalananmu di sini. Pisahkan paragraf dengan baris kosong..."
              className="w-full rounded-xl bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/15 leading-relaxed"
            />
          </div>

          <div className="pt-3 border-t border-stone-200 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/guides')}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={mutation.isPending}
              disabled={!title.trim() || !content.trim()}
            >
              {status === 'published' ? 'Terbitkan Panduan' : 'Simpan Draf'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
