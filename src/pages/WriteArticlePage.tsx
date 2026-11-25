import { useState, useRef } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createArticle } from '@/lib/api/articles'
import { uploadImageToSupabase } from '@/lib/api/storage'
import type { CreateArticlePayload } from '@/types/article'
import { Upload } from 'lucide-react'

export function WriteArticlePage() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  
  const [title, setTitle] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [content, setContent] = useState('')
  const [coverImageUrl, setCoverImageUrl] = useState('https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80')
  const [city, setCity] = useState('Yogyakarta')
  const [tagInput, setTagInput] = useState('Wisata')
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const location = useLocation()
  
  const returnTo = location.state?.returnTo || '/account'
  const returnState = returnTo === '/account' ? { tab: 'artikel' } : undefined

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    setUploadError(null)

    try {
      // Compress to WebP & Upload to Supabase Storage article-images bucket
      const cdnUrl = await uploadImageToSupabase(file, 'article-images')
      setCoverImageUrl(cdnUrl)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Gagal mengunggah dan mengompresi gambar.'
      setUploadError(message)
    } finally {
      setIsUploading(false)
    }
  }

  const mutation = useMutation({
    mutationFn: (payload: CreateArticlePayload) => createArticle(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['articles'] })
      navigate('/articles', { replace: true })
    }
  })

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
        <h2 className="font-display text-2xl font-bold text-neutral-900 mb-3 uppercase tracking-tight">Login Diperlukan</h2>
        <p className="text-neutral-600 mb-6 text-xs">Silakan masuk untuk membagikan panduan travel Anda.</p>
        <Link to="/auth" className="px-6 py-3 bg-primary-700 hover:bg-primary-600 active:bg-primary-800 text-neutral-0 border border-neutral-900 shadow-hard-sm font-bold text-xs uppercase tracking-wider rounded-none">
          Masuk / Daftar
        </Link>
      </div>
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const payload: CreateArticlePayload = {
      title,
      excerpt,
      content: [{ id: 'b1', type: 'paragraph', text: content }],
      cover_image_url: coverImageUrl || 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80',
      status: 'published',
      city,
      cities: [city],
      tag_ids: [],
    }
    
    mutation.mutate(payload)
  }

  return (
    <div className="w-full h-[100dvh] overflow-y-auto bg-neutral-50 scrollbar-thin">
      <div className="w-full max-w-3xl mx-auto p-4 sm:p-6 lg:p-8 pt-24 lg:pt-28 pb-24 min-h-[calc(100vh-64px)]">
        <div className="mb-6 pb-4 border-b border-neutral-200">
          <h1 className="font-display font-bold text-2xl text-neutral-900 mb-1 uppercase tracking-tight">
            Tulis Panduan Travel
          </h1>
          <p className="text-neutral-600 text-xs">
            Bagikan panduan rute, tips, dan pengalaman perjalananmu ke komunitas KotaU.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 bg-neutral-0 p-6 border-2 border-neutral-900 shadow-hard-4 rounded-none">
          {/* Cover Image Input with Live Preview & WebP File Upload */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700 flex items-center justify-between">
              <span>Gambar Sampul (Cover Image)</span>
              <span className="text-[10px] font-bold text-primary-700 bg-primary-50 px-2 py-0.5 border border-primary-200">Auto-WebP</span>
            </label>

            {/* Upload Button + File Input */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="px-4 py-2.5 rounded-none border border-neutral-900 bg-primary-50 hover:bg-primary-100 text-primary-700 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-hard-sm disabled:opacity-50"
              >
                <Upload className="text-base" strokeWidth={2} />
                {isUploading ? 'Mengompresi & Mengunggah...' : 'Unggah Foto'}
              </button>
              <span className="text-[11px] text-neutral-500 text-center sm:text-left">atau masukkan URL gambar di bawah</span>
            </div>

            {uploadError && (
              <p className="text-[11px] font-bold text-error">{uploadError}</p>
            )}

            <input
              id="coverImageUrl"
              type="url"
              required
              value={coverImageUrl}
              onChange={e => setCoverImageUrl(e.target.value)}
              className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:outline-none focus:border-2 focus:border-primary-700"
              placeholder="https://images.unsplash.com/..."
            />

            {coverImageUrl && (
              <div className="relative w-full aspect-video rounded-none overflow-hidden bg-neutral-100 border border-neutral-900 mt-2 shadow-hard-sm">
                <img src={coverImageUrl} alt="Preview Sampul" className="w-full h-full object-cover" />
                {isUploading && (
                  <div className="absolute inset-0 bg-neutral-900/60 flex items-center justify-center text-white font-bold text-xs">
                    Mengompresi ke WebP & Mengunggah...
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Title */}
          <div className="space-y-1">
            <label htmlFor="title" className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Judul Panduan</label>
            <input
              id="title"
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs font-medium focus:outline-none focus:border-2 focus:border-primary-700"
              placeholder="Contoh: 3 Hari Eksplorasi Kuliner Malam di Jogja"
            />
          </div>

          {/* City & Tag Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="city" className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Kota / Wilayah</label>
              <select
                id="city"
                value={city}
                onChange={e => setCity(e.target.value)}
                className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs font-medium focus:outline-none focus:border-2 focus:border-primary-700 cursor-pointer"
              >
                <option value="Yogyakarta">Yogyakarta</option>
                <option value="Sleman">Sleman</option>
                <option value="Bantul">Bantul</option>
                <option value="Kulon Progo">Kulon Progo</option>
                <option value="Gunungkidul">Gunungkidul</option>
                <option value="Magelang">Magelang</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="tag" className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Kategori / Tag</label>
              <input
                id="tag"
                type="text"
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs font-medium focus:outline-none focus:border-2 focus:border-primary-700"
                placeholder="Contoh: Sejarah, Kuliner, Alam"
              />
            </div>
          </div>

          {/* Excerpt */}
          <div className="space-y-1">
            <label htmlFor="excerpt" className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Ringkasan Panduan</label>
            <textarea
              id="excerpt"
              required
              value={excerpt}
              onChange={e => setExcerpt(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:outline-none focus:border-2 focus:border-primary-700 resize-none"
              placeholder="Tulis ringkasan singkat tentang panduan ini..."
            />
          </div>

          {/* Content */}
          <div className="space-y-1">
            <label htmlFor="content" className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">Isi Panduan Travel</label>
            <textarea
              id="content"
              required
              value={content}
              onChange={e => setContent(e.target.value)}
              rows={8}
              className="w-full px-3 py-2 rounded-none border border-neutral-200 bg-neutral-50 text-neutral-900 text-xs focus:outline-none focus:border-2 focus:border-primary-700"
              placeholder="Tulis detail panduan travel di sini..."
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-3 flex justify-end gap-3 border-t border-neutral-200">
            <button
              type="button"
              onClick={() => {
                if (window.history.length > 2) {
                  navigate(-1)
                } else {
                  navigate(returnTo, { state: returnState, replace: true })
                }
              }}
              className="px-5 h-[40px] border-2 border-neutral-900 bg-transparent rounded-none font-bold text-xs uppercase tracking-wider text-neutral-900 hover:bg-neutral-100:bg-neutral-800 cursor-pointer"
            >
              Batal
            </button>
            <button 
              type="submit" 
              disabled={mutation.isPending}
              className="px-6 h-[40px] bg-bauhaus-yellow hover:bg-bauhaus-yellow/90 text-neutral-900 border-2 border-neutral-900 rounded-none font-bold text-xs uppercase tracking-wider shadow-hard active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
            >
              {mutation.isPending ? 'Menerbitkan...' : 'Terbitkan Panduan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
