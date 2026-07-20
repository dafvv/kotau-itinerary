export interface CompressOptions {
  maxWidth?: number
  maxHeight?: number
  quality?: number
  fileName?: string
}

/**
 * Converts any input File or Blob (JPEG, PNG, WEBP, etc.) into an optimized WebP File
 * using HTML5 Canvas API.
 */
export async function compressImageToWebP(
  fileOrBlob: File | Blob,
  options: CompressOptions = {}
): Promise<File> {
  const maxWidth = options.maxWidth ?? 1200
  const maxHeight = options.maxHeight ?? 1200
  const quality = options.quality ?? 0.82
  const fileName = options.fileName || (fileOrBlob instanceof File ? fileOrBlob.name.replace(/\.[^/.]+$/, '') : 'compressed') + '.webp'

  return new Promise((resolve, reject) => {
    const img = new Image()
    const objectUrl = URL.createObjectURL(fileOrBlob)

    img.onload = () => {
      URL.revokeObjectURL(objectUrl)

      let width = img.width
      let height = img.height

      // Scale proportionally down if larger than maximum dimensions
      if (width > maxWidth || height > maxHeight) {
        if (width / height > maxWidth / maxHeight) {
          height = Math.round((height * maxWidth) / width)
          width = maxWidth
        } else {
          width = Math.round((width * maxHeight) / height)
          height = maxHeight
        }
      }

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height

      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('Gagal menginisialisasi HTML5 Canvas Context.'))
        return
      }

      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, width, height)

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Gagal mengompresi gambar ke format WebP.'))
            return
          }
          const compressedFile = new File([blob], fileName, {
            type: 'image/webp',
            lastModified: Date.now(),
          })
          resolve(compressedFile)
        },
        'image/webp',
        quality
      )
    }

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Gagal memuat berkas gambar.'))
    }

    img.src = objectUrl
  })
}
