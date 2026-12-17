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
    <div className="max-w-[820px] mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-8">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/guides"
          className="inline-flex items-center gap-2 text-[14px] font-bold font-display text-ink-600 hover:text-ink-900 transition-colors"
        >
          <ArrowLeft size={16} strokeWidth={2} />
          <span>Kembali ke Panduan</span>
        </Link>
      </div>

      <div className="space-y-2">
        <h1 className="font-display font-extrabold text-[clamp(34px,4.8vw,52px)] leading-[0.98] tracking-[-0.015em] text-ink-900">
          Tulis Panduan Perjalanan
        </h1>
        <p className="text-[17px] text-ink-600 leading-relaxed">
          Bagikan rute kota, tips transportasi, atau rekomendasi kuliner lokal untuk komunitas.
        </p>
      </div>

      <Card padding="none" className="rounded-[32px] p-6 sm:p-10 shadow-xs">
        <form onSubmit={handleSubmit} className="space-y-7">
          {/* Cover Image */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[13px] font-bold font-display text-ink-700">
                Gambar sampul (opsional)
              </label>
              <Badge variant="sky">Kompresi otomatis WebP</Badge>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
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
                className="flex-1 h-10 rounded-[14px] bg-field crest-hairline px-4 text-[13px] text-ink-900 placeholder:text-ink-400 transition-all focus:outline-none focus:bg-paper focus:ring-2 focus:ring-primary-600"
              />
            </div>

            {coverImageUrl && (
              <div className="aspect-[16/9] w-full rounded-[22px] overflow-hidden crest-hairline bg-field">
                <img
                  src={coverImageUrl}
                  alt="Pratinjau sampul"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label
              htmlFor="guide-title"
              className="text-[13px] font-bold font-display text-ink-700 block"
            >
              Judul panduan
              <span className="ml-1 text-error" aria-hidden="true">
                *
              </span>
            </label>
            <input
              id="guide-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="3 Hari Menyusuri Kuliner & Sejarah Yogyakarta"
              className="w-full rounded-[18px] bg-field px-5 py-4 font-display text-3xl sm:text-4xl font-black text-ink-900 placeholder:text-ink-400/70 transition-all focus:outline-none focus:bg-paper focus:ring-2 focus:ring-primary-600"
            />
          </div>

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
              className="text-[13px] font-bold font-display text-ink-700 mb-2 block"
            >
              Ringkasan singkat
            </label>
            <textarea
              id="guide-excerpt"
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Ringkasan 1–2 kalimat tentang isi panduan ini..."
              className="w-full rounded-[18px] bg-field crest-hairline px-4 py-3 text-[15px] text-ink-900 placeholder:text-ink-400 transition-all focus:outline-none focus:bg-paper focus:ring-2 focus:ring-primary-600 resize-none"
            />
          </div>

          {/* Crest Block Editor */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-bold font-display text-ink-700">
                Isi panduan
                <span className="ml-1 text-error" aria-hidden="true">
                  *
                </span>
              </span>
              <span className="text-[13px] text-ink-400 tabular-nums">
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

            <div className="space-y-3.5">
              {blocks.map((block, index) => {
                const typeKey = (
                  block.type in BLOCK_TYPE_LABELS ? block.type : 'paragraph'
                ) as EditableBlockType
                const meta = BLOCK_TYPE_LABELS[typeKey]

                return (
                  <div
                    key={block.id}
                    className="rounded-[22px] bg-field/60 crest-hairline p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge variant={meta.tone}>{meta.label}</Badge>
                        {block.type === 'heading' && (
                          <div className="inline-flex items-center rounded-[12px] bg-field p-0.5">
                            {([2, 3] as const).map((lvl) => (
                              <button
                                key={lvl}
                                type="button"
                                onClick={() => updateBlock(block.id, { level: lvl })}
                                className={`px-2.5 py-1 rounded-[10px] text-[12px] font-extrabold font-display transition-colors cursor-pointer ${
                                  (block.level ?? 2) === lvl
                                    ? 'bg-paper text-ink-900 shadow-xs'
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
                          className="p-2 rounded-[10px] text-ink-500 hover:text-ink-900 hover:bg-field disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
                          aria-label="Naikkan blok"
                        >
                          <ArrowUp size={14} strokeWidth={1.85} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveBlock(index, 1)}
                          disabled={index === blocks.length - 1}
                          className="p-2 rounded-[10px] text-ink-500 hover:text-ink-900 hover:bg-field disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
                          aria-label="Turunkan blok"
                        >
                          <ArrowDown size={14} strokeWidth={1.85} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeBlock(block.id)}
                          disabled={blocks.length <= 1}
                          className="p-2 rounded-[10px] text-ink-400 hover:text-error hover:bg-pastel-blush disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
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
                        className="w-full rounded-[16px] bg-paper crest-hairline px-4 py-3 text-[15px] text-ink-900 placeholder:text-ink-400 transition-all focus:outline-none focus:ring-2 focus:ring-primary-600 leading-relaxed"
                      />
                    )}

                    {block.type === 'heading' && (
                      <input
                        type="text"
                        value={block.text ?? ''}
                        onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                        placeholder="Judul bagian panduan..."
                        aria-label={`Blok subjudul ${index + 1}`}
                        className="w-full h-11 rounded-[16px] bg-paper crest-hairline px-4 font-display text-lg font-black text-ink-900 placeholder:text-ink-400 transition-all focus:outline-none focus:ring-2 focus:ring-primary-600"
                      />
                    )}

                    {block.type === 'quote' && (
                      <textarea
                        rows={3}
                        value={block.text ?? ''}
                        onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                        placeholder="Tulis catatan penting atau kutipan menarik..."
                        aria-label={`Blok kutipan ${index + 1}`}
                        className="w-full rounded-[16px] bg-pastel-sky/70 px-4 py-3 text-[15px] italic text-ink-800 placeholder:text-ink-500 transition-all focus:outline-none focus:ring-2 focus:ring-primary-600 leading-relaxed"
                      />
                    )}

                    {block.type === 'image' && (
                      <div className="space-y-3">
                        <div className="flex flex-col sm:flex-row gap-2.5">
                          <Button
                            type="button"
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
                            className="flex-1 h-10 rounded-[14px] bg-paper crest-hairline px-3.5 text-[13px] text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-primary-600"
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
                          className="w-full h-10 rounded-[14px] bg-paper crest-hairline px-3.5 text-[13px] text-ink-800 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-primary-600"
                        />
                        {block.image_url && (
                          <div className="aspect-[16/9] w-full rounded-[18px] overflow-hidden crest-hairline bg-field">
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
                        <hr className="border-t border-hairline" />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Add Block Toolbar */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="text-[13px] font-bold font-display text-ink-500 mr-1">
                Tambah blok:
              </span>
              <button
                type="button"
                onClick={() => addBlock('paragraph')}
                className="h-9 px-3.5 rounded-[14px] bg-field hover:bg-surface-hover text-[13px] font-extrabold font-display text-ink-800 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Pilcrow size={14} strokeWidth={1.85} />
                <span>Paragraf</span>
              </button>
              <button
                type="button"
                onClick={() => addBlock('heading')}
                className="h-9 px-3.5 rounded-[14px] bg-field hover:bg-pastel-sky hover:text-pastel-sky-ink text-[13px] font-extrabold font-display text-ink-800 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Heading2 size={14} strokeWidth={1.85} />
                <span>Subjudul</span>
              </button>
              <button
                type="button"
                onClick={() => addBlock('quote')}
                className="h-9 px-3.5 rounded-[14px] bg-field hover:bg-pastel-lavender hover:text-pastel-lavender-ink text-[13px] font-extrabold font-display text-ink-800 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Quote size={14} strokeWidth={1.85} />
                <span>Kutipan</span>
              </button>
              <button
                type="button"
                onClick={() => addBlock('image')}
                className="h-9 px-3.5 rounded-[14px] bg-field hover:bg-pastel-peach hover:text-pastel-peach-ink text-[13px] font-extrabold font-display text-ink-800 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ImagePlus size={14} strokeWidth={1.85} />
                <span>Gambar</span>
              </button>
              <button
                type="button"
                onClick={() => addBlock('divider')}
                className="h-9 px-3.5 rounded-[14px] bg-field hover:bg-pastel-sage hover:text-pastel-sage-ink text-[13px] font-extrabold font-display text-ink-800 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Minus size={14} strokeWidth={1.85} />
                <span>Pemisah</span>
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-divider flex items-center justify-end gap-3">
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
