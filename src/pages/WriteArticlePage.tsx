import { useState, useRef } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createArticle } from '@/lib/api/articles'
import { uploadImageToSupabase } from '@/lib/api/storage'
import type { CreateArticlePayload } from '@/types/article'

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
      // Compress to WebP & Upload to Supabase Storage articles bucket
      const cdnUrl = await uploadImageToSupabase(file, 'articles')
      setCoverImageUrl(cdnUrl)
    } catch (err: any) {
      console.error('Upload error:', err)
      setUploadError(err.message || 'Gagal mengunggah dan mengompresi gambar.')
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
        <h2 className="font-display text-3xl font-black text-text-primary mb-4">Login Diperlukan</h2>
        <p className="text-text-secondary mb-8">Silakan masuk untuk membagikan ceritamu.</p>
        <Link to="/auth" className="px-8 py-3 bg-brand-blue text-white rounded-full font-bold hover:bg-brand-blue/90 transition-transform">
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
    <div className="w-full h-[100dvh] overflow-y-auto bg-surface scrollbar-thin">
      <div className="w-full max-w-3xl mx-auto p-4 sm:p-6 lg:p-8 pt-24 lg:pt-28 pb-24 min-h-[calc(100vh-64px)]">
        <div className="mb-8">
        <h1 className="font-display font-black text-3xl text-text-primary mb-2">
          Tulis Cerita
        </h1>
        <p className="text-text-secondary">
          Bagikan pengalaman dan tips perjalananmu ke komunitas KotaU.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Cover Image Input with Live Preview & WebP File Upload */}
        <div className="space-y-3">
          <label className="text-sm font-bold text-text-primary flex items-center justify-between">
            <span>Gambar Sampul (Cover Image)</span>
            <span className="text-xs font-semibold text-brand-blue bg-brand-blue/10 px-2 py-0.5 rounded-md">Auto-WebP 80%</span>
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
              className="px-5 py-3 rounded-xl border border-dashed border-brand-blue/40 bg-brand-blue/5 hover:bg-brand-blue/10 text-brand-blue font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-lg">upload_file</span>
              {isUploading ? 'Mengompresi WebP & Uploading...' : 'Unggah Foto dari Perangkat'}
            </button>
            <span className="text-xs text-text-muted text-center sm:text-left">atau masukkan URL gambar di bawah</span>
          </div>

          {uploadError && (
            <p className="text-xs font-semibold text-red-500">{uploadError}</p>
          )}

          <input
            id="coverImageUrl"
            type="url"
            required
            value={coverImageUrl}
            onChange={e => setCoverImageUrl(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-border bg-surface text-text-primary focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all text-sm"
            placeholder="https://images.unsplash.com/..."
          />

          {coverImageUrl && (
            <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-surface-secondary border border-border mt-2 shadow-sm group">
              <img src={coverImageUrl} alt="Preview Sampul" className="w-full h-full object-cover" />
              {isUploading && (
                <div className="absolute inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center text-white font-bold text-sm">
                  Mengompresi ke WebP & Mengunggah...
                </div>
              )}
            </div>
          )}
        </div>

        {/* Title */}
        <div className="space-y-1">
          <label htmlFor="title" className="text-sm font-bold text-text-primary">Judul Artikel</label>
          <input
            id="title"
            type="text"
            required
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-border bg-surface text-text-primary focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all"
            placeholder="Contoh: 3 Hari Eksplorasi Kuliner Malam di Jogja"
          />
        </div>

        {/* City & Tag Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label htmlFor="city" className="text-sm font-bold text-text-primary">Kota / Wilayah</label>
            <select
              id="city"
              value={city}
              onChange={e => setCity(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border bg-surface text-text-primary focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all cursor-pointer"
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
            <label htmlFor="tag" className="text-sm font-bold text-text-primary">Kategori / Tag</label>
            <input
              id="tag"
              type="text"
              value={tagInput}
              onChange={e => setTagInput(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border bg-surface text-text-primary focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all"
              placeholder="Contoh: Sejarah, Kuliner, Alam"
            />
          </div>
        </div>

        {/* Excerpt */}
        <div className="space-y-1">
          <label htmlFor="excerpt" className="text-sm font-bold text-text-primary">Ringkasan (Excerpt)</label>
          <textarea
            id="excerpt"
            required
            value={excerpt}
            onChange={e => setExcerpt(e.target.value)}
            rows={2}
            className="w-full px-4 py-3 rounded-xl border border-border bg-surface text-text-primary focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all resize-none"
            placeholder="Tulis ringkasan singkat tentang ceritamu..."
          />
        </div>

        {/* Content */}
        <div className="space-y-1">
          <label htmlFor="content" className="text-sm font-bold text-text-primary">Isi Cerita</label>
          <textarea
            id="content"
            required
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={10}
            className="w-full px-4 py-3 rounded-xl border border-border bg-surface text-text-primary focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all"
            placeholder="Tulis detail ceritamu di sini..."
          />
        </div>

        {/* Action Buttons */}
        <div className="pt-4 flex justify-end gap-3 border-t border-border/50">
          <button
            type="button"
            onClick={() => {
              if (window.history.length > 2) {
                navigate(-1)
              } else {
                navigate(returnTo, { state: returnState, replace: true })
              }
            }}
            className="px-6 py-3 rounded-full font-bold text-text-secondary hover:bg-surface-secondary transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button 
            type="submit" 
            disabled={mutation.isPending}
            className="px-8 py-3 bg-brand-blue text-white rounded-full font-bold hover:bg-brand-blue/90 transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
          >
            {mutation.isPending ? 'Menerbitkan...' : 'Terbitkan Cerita'}
          </button>
        </div>
      </form>
    </div>
  </div>
)
}
