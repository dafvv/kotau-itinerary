import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Heading2,
  ImagePlus,
  Minus,
  Pilcrow,
  Quote,
  Trash2,
  Upload,
} from 'lucide-react'
import { createArticle, fetchArticleTags } from '@/lib/api/articles'
import { fetchUserItineraries } from '@/lib/api/itinerary'
import { uploadImageToSupabase } from '@/lib/api/storage'
import type {
  ArticleStatus,
  ContentBlock,
  ContentBlockType,
  CreateArticlePayload,
} from '@/types/article'
import {
  Badge,
  Button,
  Card,
  FilterChip,
  Input,
  Select,
  useToast,
} from '@/components/ui'

type EditableBlockType = Extract<
  ContentBlockType,
  'paragraph' | 'heading' | 'quote' | 'image' | 'divider'
>

const BLOCK_TYPE_LABELS: Record<
  EditableBlockType,
  { label: string; tone: 'default' | 'sky' | 'lavender' | 'peach' | 'sage' }
> = {
  paragraph: { label: 'Paragraf', tone: 'default' },
  heading: { label: 'Subjudul', tone: 'sky' },
  quote: { label: 'Kutipan', tone: 'lavender' },
  image: { label: 'Gambar', tone: 'peach' },
  divider: { label: 'Pemisah', tone: 'sage' },
}

export function WriteArticlePage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const blockCounterRef = useRef(2)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const blockFileInputRef = useRef<HTMLInputElement>(null)
  const [activeImageBlockId, setActiveImageBlockId] = useState<string | null>(null)

  const [title, setTitle] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [blocks, setBlocks] = useState<ContentBlock[]>([
    { id: 'b-1', type: 'paragraph', text: '' },
  ])
  const [coverImageUrl, setCoverImageUrl] = useState('')
  const [city, setCity] = useState('Yogyakarta')
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([])
  const [selectedItineraryId, setSelectedItineraryId] = useState('')
  const [status, setStatus] = useState<ArticleStatus>('published')
  const [isUploading, setIsUploading] = useState(false)
  const [uploadingBlockId, setUploadingBlockId] = useState<string | null>(null)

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

  const handleBlockImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    const targetId = activeImageBlockId
    if (!file || !targetId) return

    setUploadingBlockId(targetId)
    try {
      const cdnUrl = await uploadImageToSupabase(file, 'article-images')
      updateBlock(targetId, { image_url: cdnUrl })
      toast.success('Foto blok berhasil diunggah.')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunggah foto.')
    } finally {
      setUploadingBlockId(null)
      setActiveImageBlockId(null)
      if (blockFileInputRef.current) blockFileInputRef.current.value = ''
    }
  }

  const toggleTag = (tagId: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    )
  }

  const addBlock = (type: EditableBlockType) => {
    const nextId = `b-${blockCounterRef.current++}`
    const newBlock: ContentBlock =
      type === 'heading'
        ? { id: nextId, type: 'heading', level: 2, text: '' }
        : type === 'image'
          ? { id: nextId, type: 'image', image_url: '', caption: '' }
          : type === 'divider'
            ? { id: nextId, type: 'divider' }
            : { id: nextId, type, text: '' }
    setBlocks((prev) => [...prev, newBlock])
  }

  const updateBlock = (id: string, patch: Partial<ContentBlock>) => {
    setBlocks((prev) =>
      prev.map((block) => (block.id === id ? { ...block, ...patch } : block))
    )
  }

  const moveBlock = (index: number, direction: -1 | 1) => {
    setBlocks((prev) => {
      const target = index + direction
      if (target < 0 || target >= prev.length) return prev
      const copy = [...prev]
      const [moved] = copy.splice(index, 1)
      copy.splice(target, 0, moved)
      return copy
    })
  }

  const removeBlock = (id: string) => {
    setBlocks((prev) => (prev.length <= 1 ? prev : prev.filter((b) => b.id !== id)))
  }

  const hasValidContent = blocks.some((b) => {
    if (b.type === 'image') return Boolean(b.image_url?.trim())
    if (b.type === 'divider') return false
    return Boolean(b.text?.trim())
  })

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
    if (!hasValidContent) return

    const finalBlocks: ContentBlock[] = blocks
      .filter((b) => {
        if (b.type === 'divider') return true
        if (b.type === 'image') return Boolean(b.image_url?.trim())
        return Boolean(b.text?.trim())
      })
      .map((b) => {
        if (b.type === 'image') {
          return {
            id: b.id,
            type: 'image',
            image_url: b.image_url?.trim(),
            caption: b.caption?.trim() || undefined,
          }
        }
        if (b.type === 'heading') {
          return {
            id: b.id,
            type: 'heading',
            level: b.level ?? 2,
            text: b.text?.trim(),
          }
        }
        if (b.type === 'divider') {
          return { id: b.id, type: 'divider' }
        }
        return {
          id: b.id,
          type: b.type,
          text: b.text?.trim(),
        }
      })

    if (selectedItineraryId) {
      const selectedTrip = userItineraries.find((it) => it.id === selectedItineraryId)
      finalBlocks.push({
        id: 'b-itinerary',
        type: 'embed_itinerary',
        itinerary_id: selectedItineraryId,
        caption: selectedTrip?.title || 'Lihat Itinerary Perjalanan',
      })
    }

    const payload: CreateArticlePayload = {
      title,
      excerpt: excerpt.trim() || null,
      content: finalBlocks,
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
          className="inline-flex items-center gap-1.5 text-sm font-medium font-ui-round text-ink-600 hover:text-ink-900 transition-colors"
        >
          <ArrowLeft size={16} strokeWidth={1.85} />
          <span>Kembali ke Panduan</span>
        </Link>
      </div>

      <div>
        <h1 className="font-display text-3xl font-bold text-ink-900 tracking-tight">
          Tulis Panduan Perjalanan
        </h1>
        <p className="text-sm text-ink-500 mt-1.5">
          Bagikan rute kota, tips transportasi, atau rekomendasi kuliner lokal untuk komunitas.
        </p>
      </div>

      <Card padding="lg" className="shadow-xs">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Cover Image */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-medium font-ui-round text-ink-700">
                Gambar sampul (opsional)
              </label>
              <Badge variant="sky">Kompresi otomatis WebP</Badge>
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
                pill
                variant="outline"
                size="sm"
                isLoading={isUploading}
                leftIcon={<Upload size={14} strokeWidth={1.85} />}
                onClick={() => fileInputRef.current?.click()}
              >
                Unggah Foto
              </Button>
              <input
                type="url"
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                placeholder="Atau tempel URL gambar..."
                aria-label="URL gambar sampul"
                className="flex-1 h-10 rounded-2xl bg-surface-card border border-ink-200 px-3.5 text-xs text-ink-900 placeholder:text-ink-400 transition-all focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/12"
              />
            </div>

            {coverImageUrl && (
              <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden border border-ink-200/80 bg-surface-subtle">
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

            <Select
              id="guide-status"
              label="Status publikasi"
              value={status}
              onChange={(e) => setStatus(e.target.value as ArticleStatus)}
            >
              <option value="published">Terbitkan langsung</option>
              <option value="draft">Simpan sebagai draf</option>
            </Select>
          </div>

          {tags.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-medium font-ui-round text-ink-700 block">
                Topik panduan
              </span>
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <FilterChip
                    key={tag.id}
                    tone="sky"
                    active={selectedTagIds.includes(tag.id)}
                    onClick={() => toggleTag(tag.id)}
                  >
                    {tag.name}
                  </FilterChip>
                ))}
              </div>
            </div>
          )}

          {userItineraries.length > 0 && (
            <Select
              id="guide-itinerary"
              label="Sematkan Itinerary (opsional)"
              value={selectedItineraryId}
              onChange={(e) => setSelectedItineraryId(e.target.value)}
            >
              <option value="">Tidak ada itinerary tersemat</option>
              {userItineraries.map((trip) => (
                <option key={trip.id} value={trip.id}>
                  {trip.title} ({trip.city} • {trip.days.length} Hari)
                </option>
              ))}
            </Select>
          )}

          <div>
            <label
              htmlFor="guide-excerpt"
              className="text-xs font-medium font-ui-round text-ink-700 mb-1.5 block"
            >
              Ringkasan singkat
            </label>
            <textarea
              id="guide-excerpt"
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Ringkasan 1–2 kalimat tentang isi panduan ini..."
              className="w-full rounded-2xl bg-surface-card border border-ink-200 px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 transition-all focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/12 resize-none"
            />
          </div>

          {/* Crest Block Editor */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium font-ui-round text-ink-700">
                Isi panduan
                <span className="ml-1 text-error" aria-hidden="true">
                  *
                </span>
              </span>
              <span className="text-[11px] text-ink-500 tabular-nums">
                {blocks.length} blok konten
              </span>
            </div>

            <input
              ref={blockFileInputRef}
              type="file"
              accept="image/*"
              onChange={handleBlockImageUpload}
              className="hidden"
            />

            <div className="space-y-3">
              {blocks.map((block, index) => {
                const typeKey = (
                  block.type in BLOCK_TYPE_LABELS ? block.type : 'paragraph'
                ) as EditableBlockType
                const meta = BLOCK_TYPE_LABELS[typeKey]

                return (
                  <div
                    key={block.id}
                    className="rounded-2xl bg-surface-card border border-ink-200/80 p-4 space-y-3 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge variant={meta.tone}>{meta.label}</Badge>
                        {block.type === 'heading' && (
                          <div className="inline-flex items-center rounded-full border border-ink-200/80 bg-surface-subtle p-0.5">
                            {([2, 3] as const).map((lvl) => (
                              <button
                                key={lvl}
                                type="button"
                                onClick={() => updateBlock(block.id, { level: lvl })}
                                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold font-ui-round transition-colors cursor-pointer ${
                                  (block.level ?? 2) === lvl
                                    ? 'bg-surface-card text-ink-900 shadow-xs'
                                    : 'text-ink-500 hover:text-ink-800'
                                }`}
                              >
                                H{lvl}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveBlock(index, -1)}
                          disabled={index === 0}
                          className="p-1.5 rounded-full text-ink-500 hover:text-ink-900 hover:bg-surface-subtle disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
                          aria-label="Naikkan blok"
                        >
                          <ArrowUp size={14} strokeWidth={1.85} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveBlock(index, 1)}
                          disabled={index === blocks.length - 1}
                          className="p-1.5 rounded-full text-ink-500 hover:text-ink-900 hover:bg-surface-subtle disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
                          aria-label="Turunkan blok"
                        >
                          <ArrowDown size={14} strokeWidth={1.85} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeBlock(block.id)}
                          disabled={blocks.length <= 1}
                          className="p-1.5 rounded-full text-ink-400 hover:text-error hover:bg-pastel-blush disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
                          aria-label="Hapus blok"
                        >
                          <Trash2 size={14} strokeWidth={1.85} />
                        </button>
                      </div>
                    </div>

                    {block.type === 'paragraph' && (
                      <textarea
                        rows={4}
                        value={block.text ?? ''}
                        onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                        placeholder="Tulis cerita perjalanan, tips lokal, atau panduan rute..."
                        aria-label={`Blok paragraf ${index + 1}`}
                        className="w-full rounded-xl bg-surface-subtle/60 border border-ink-200 px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 transition-all focus:outline-none focus:bg-surface-card focus:border-primary-500 focus:ring-4 focus:ring-primary-500/12 leading-relaxed"
                      />
                    )}

                    {block.type === 'heading' && (
                      <input
                        type="text"
                        value={block.text ?? ''}
                        onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                        placeholder="Judul bagian panduan..."
                        aria-label={`Blok subjudul ${index + 1}`}
                        className="w-full h-10 rounded-xl bg-surface-subtle/60 border border-ink-200 px-3.5 font-display text-base font-semibold text-ink-900 placeholder:text-ink-400 transition-all focus:outline-none focus:bg-surface-card focus:border-primary-500 focus:ring-4 focus:ring-primary-500/12"
                      />
                    )}

                    {block.type === 'quote' && (
                      <textarea
                        rows={3}
                        value={block.text ?? ''}
                        onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                        placeholder="Tulis catatan penting atau kutipan menarik..."
                        aria-label={`Blok kutipan ${index + 1}`}
                        className="w-full rounded-xl bg-pastel-sky/35 border border-pastel-sky-border px-3.5 py-2.5 text-sm italic text-ink-800 placeholder:text-ink-400 transition-all focus:outline-none focus:bg-pastel-sky/50 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/12 leading-relaxed"
                      />
                    )}

                    {block.type === 'image' && (
                      <div className="space-y-2.5">
                        <div className="flex flex-col sm:flex-row gap-2">
                          <Button
                            type="button"
                            pill
                            variant="outline"
                            size="sm"
                            isLoading={uploadingBlockId === block.id}
                            leftIcon={<Upload size={13} strokeWidth={1.85} />}
                            onClick={() => {
                              setActiveImageBlockId(block.id)
                              blockFileInputRef.current?.click()
                            }}
                          >
                            Unggah
                          </Button>
                          <input
                            type="url"
                            value={block.image_url ?? ''}
                            onChange={(e) =>
                              updateBlock(block.id, { image_url: e.target.value })
                            }
                            placeholder="Atau tempel URL gambar..."
                            aria-label={`URL gambar blok ${index + 1}`}
                            className="flex-1 h-9 rounded-xl bg-surface-subtle/60 border border-ink-200 px-3 text-xs text-ink-900 placeholder:text-ink-400 focus:outline-none focus:bg-surface-card focus:border-primary-500"
                          />
                        </div>
                        <input
                          type="text"
                          value={block.caption ?? ''}
                          onChange={(e) =>
                            updateBlock(block.id, { caption: e.target.value })
                          }
                          placeholder="Keterangan foto (opsional)..."
                          aria-label={`Keterangan foto blok ${index + 1}`}
                          className="w-full h-9 rounded-xl bg-surface-subtle/60 border border-ink-200 px-3 text-xs text-ink-800 placeholder:text-ink-400 focus:outline-none focus:bg-surface-card focus:border-primary-500"
                        />
                        {block.image_url && (
                          <div className="aspect-[16/9] w-full rounded-xl overflow-hidden border border-ink-200/80 bg-surface-subtle">
                            <img
                              src={block.image_url}
                              alt={block.caption || 'Pratinjau blok gambar'}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {block.type === 'divider' && (
                      <div className="py-2">
                        <hr className="border-ink-200" />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Add Block Toolbar */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-xs font-medium font-ui-round text-ink-500 mr-1">
                Tambah blok:
              </span>
              <button
                type="button"
                onClick={() => addBlock('paragraph')}
                className="h-8 px-3 rounded-full bg-surface-subtle hover:bg-surface-hover border border-ink-200/80 text-xs font-medium font-ui-round text-ink-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Pilcrow size={13} strokeWidth={1.85} />
                <span>Paragraf</span>
              </button>
              <button
                type="button"
                onClick={() => addBlock('heading')}
                className="h-8 px-3 rounded-full bg-surface-subtle hover:bg-pastel-sky hover:border-pastel-sky-border hover:text-pastel-sky-ink border border-ink-200/80 text-xs font-medium font-ui-round text-ink-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Heading2 size={13} strokeWidth={1.85} />
                <span>Subjudul</span>
              </button>
              <button
                type="button"
                onClick={() => addBlock('quote')}
                className="h-8 px-3 rounded-full bg-surface-subtle hover:bg-pastel-lavender hover:border-pastel-lavender-border hover:text-pastel-lavender-ink border border-ink-200/80 text-xs font-medium font-ui-round text-ink-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Quote size={13} strokeWidth={1.85} />
                <span>Kutipan</span>
              </button>
              <button
                type="button"
                onClick={() => addBlock('image')}
                className="h-8 px-3 rounded-full bg-surface-subtle hover:bg-pastel-peach hover:border-pastel-peach-border hover:text-pastel-peach-ink border border-ink-200/80 text-xs font-medium font-ui-round text-ink-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ImagePlus size={13} strokeWidth={1.85} />
                <span>Gambar</span>
              </button>
              <button
                type="button"
                onClick={() => addBlock('divider')}
                className="h-8 px-3 rounded-full bg-surface-subtle hover:bg-pastel-sage hover:border-pastel-sage-border hover:text-pastel-sage-ink border border-ink-200/80 text-xs font-medium font-ui-round text-ink-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Minus size={13} strokeWidth={1.85} />
                <span>Pemisah</span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-ink-200/80 flex items-center justify-end gap-3">
            <Button
              type="button"
              pill
              variant="outline"
              onClick={() => navigate('/guides')}
            >
              Batal
            </Button>
            <Button
              type="submit"
              pill
              variant="primary"
              isLoading={mutation.isPending}
              disabled={!title.trim() || !hasValidContent}
            >
              {status === 'published' ? 'Terbitkan Panduan' : 'Simpan Draf'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
