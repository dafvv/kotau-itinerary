import { useState } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { createArticle } from '@/lib/api/articles'
import type { CreateArticlePayload } from '@/types/article'

export function WriteArticlePage() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  
  const [title, setTitle] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [content, setContent] = useState('')
  
  const location = useLocation()
  
  const returnTo = location.state?.returnTo || '/profile'
  const returnState = returnTo === '/profile' ? { tab: 'artikel' } : undefined

  const mutation = useMutation({
    mutationFn: (payload: CreateArticlePayload) => createArticle(payload),
    onSuccess: () => {
      navigate(returnTo, { state: returnState, replace: true })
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
    
    // Simulate converting simple text to structured content block
    const payload: CreateArticlePayload = {
      title,
      excerpt,
      content: [{ id: 'b1', type: 'paragraph', text: content }],
      cover_image_url: null,
      status: 'published',
      city: 'Yogyakarta', // Defaulting for demo
      cities: ['Yogyakarta'],
      tag_ids: [],
    }
    
    mutation.mutate(payload)
  }

  return (
    <div className="w-full max-w-3xl mx-auto p-4 sm:p-6 lg:p-8 pt-24 lg:pt-28 min-h-[calc(100vh-64px)]">
      <div className="mb-8">
        <h1 className="font-display font-black text-3xl text-text-primary mb-2">
          Tulis Cerita
        </h1>
        <p className="text-text-secondary">
          Bagikan pengalaman dan tips perjalananmu ke komunitas KotaU.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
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

        <div className="space-y-1">
          <label htmlFor="content" className="text-sm font-bold text-text-primary">Isi Cerita</label>
          <textarea
            id="content"
            required
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={12}
            className="w-full px-4 py-3 rounded-xl border border-border bg-surface text-text-primary focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all"
            placeholder="Tulis detail ceritamu di sini..."
          />
        </div>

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
            className="px-8 py-3 bg-brand-blue text-white rounded-full font-bold hover:bg-brand-blue/90 transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {mutation.isPending ? 'Menerbitkan...' : 'Terbitkan Cerita'}
          </button>
        </div>
      </form>
    </div>
  )
}
