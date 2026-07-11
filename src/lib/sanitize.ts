/**
 * DOMPurify sanitization wrapper for KotaU
 *
 * Security directive: ALL user-generated content that touches the DOM
 * must pass through sanitize() before rendering via dangerouslySetInnerHTML.
 *
 * Do NOT use innerHTML directly — always use textContent or sanitize().
 * This prevents XSS from article content, listing descriptions, etc.
 */
import DOMPurify from 'dompurify'
import type { Config } from 'dompurify'

/** DOMPurify config for rich article content */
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
    'href', 'title', 'target', 'rel',      // anchor
    'src', 'alt', 'width', 'height',        // image
    'class',                                // styling classes
  ],
  /**
   * Force all links to open in new tab with noopener/noreferrer.
   * This prevents reverse tabnapping attacks.
   */
  ADD_ATTR: ['target'],
  FORCE_BODY: true,
}

/** DOMPurify config for plain text content (no HTML tags allowed) */
const TEXT_CONFIG: Config = {
  ALLOWED_TAGS: [],
  ALLOWED_ATTR: [],
}

/**
 * Sanitize HTML for rendering in articles.
 * Forces external links to use rel="noopener noreferrer".
 */
export function sanitizeArticleHtml(dirty: string): string {
  const clean = String(DOMPurify.sanitize(dirty, ARTICLE_CONFIG))

  // Post-processing: add rel="noopener noreferrer" to all links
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

/**
 * Strip ALL HTML tags — returns plain text only.
 * Use for meta descriptions, card excerpts, alt text, etc.
 */
export function sanitizeToText(dirty: string): string {
  return String(DOMPurify.sanitize(dirty, TEXT_CONFIG))
}

/**
 * Validates that an embed URL is from an allowed provider.
 * Returns the sanitized URL or null if not allowed.
 *
 * Allowlist: YouTube, TikTok, Instagram only (PRD §6).
 */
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
    // Must be HTTPS
    if (parsed.protocol !== 'https:') return null
    // Must be from allowlist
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
