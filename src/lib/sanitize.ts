import DOMPurify from 'dompurify'
import type { Config } from 'dompurify'

const ARTICLE_CONFIG: Config = {
  ALLOWED_TAGS: [
    'p', 'br', 'strong', 'em', 'u', 's',
    'h1', 'h2', 'h3', 'h4',
    'ul', 'ol', 'li',
    'blockquote', 'hr',
    'a',
    'img',
    'span', 'div',
  ],
  ALLOWED_ATTR: [
    'href', 'title', 'target', 'rel',
    'src', 'alt', 'width', 'height',
    'class',
  ],
  ADD_ATTR: ['target'],
  FORCE_BODY: true,
}

const TEXT_CONFIG: Config = {
  ALLOWED_TAGS: [],
  ALLOWED_ATTR: [],
}

export function sanitizeArticleHtml(dirty: string): string {
  const clean = String(DOMPurify.sanitize(dirty, ARTICLE_CONFIG))

  const parser = new DOMParser()
  const doc = parser.parseFromString(clean, 'text/html')
  doc.querySelectorAll('a[href]').forEach((anchor) => {
    const href = anchor.getAttribute('href') ?? ''
    if (href.startsWith('http') || href.startsWith('//')) {
      anchor.setAttribute('rel', 'noopener noreferrer')
      anchor.setAttribute('target', '_blank')
    }
  })

  return doc.body.innerHTML
}

export function sanitizeToText(dirty: string): string {
  return String(DOMPurify.sanitize(dirty, TEXT_CONFIG))
}

const ALLOWED_EMBED_ORIGINS = [
  'https://www.youtube.com',
  'https://youtube.com',
  'https://youtu.be',
  'https://www.youtube-nocookie.com',
  'https://www.tiktok.com',
  'https://tiktok.com',
  'https://www.instagram.com',
  'https://instagram.com',
]

export function validateEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:') return null
    const isAllowed = ALLOWED_EMBED_ORIGINS.some(
      (origin) =>
        parsed.origin === origin ||
        parsed.hostname === new URL(origin).hostname
    )
    return isAllowed ? url : null
  } catch {
    return null
  }
}
