import { supabase, type StorageBucket } from '../supabase'
import { compressImageToWebP, type CompressOptions } from '../utils/imageCompressor'

/**
 * Compresses an input image File to WebP format and uploads it to Supabase Storage.
 * Returns the public CDN URL of the uploaded image.
 */
export async function uploadImageToSupabase(
  file: File,
  bucket: StorageBucket,
  folderPath: string = '',
  compressOptions?: CompressOptions
): Promise<string> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk mengunggah gambar.')
  }

  // 1. Compress image to WebP
  const compressedFile = await compressImageToWebP(file, compressOptions)

  // 2. Generate unique filename
  const fileExt = 'webp'
  const timeStamp = Date.now()
  const randomStr = Math.random().toString(36).substring(2, 8)
  const cleanName = file.name.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase().slice(0, 20) || 'image'
  const fileName = `${timeStamp}_${randomStr}_${cleanName}.${fileExt}`
  const trimmedFolder = folderPath.replace(/^\/+|\/+$/g, '')
  const filePath = trimmedFolder ? `${trimmedFolder}/${fileName}` : `${user.id}/${fileName}`

  // 3. Upload to Supabase Storage
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(filePath, compressedFile, {
      contentType: 'image/webp',
      cacheControl: '360000',
      upsert: false,
    })

  if (error) {
    throw new Error(`Gagal mengunggah gambar: ${error.message}`)
  }

  // 4. Get public URL
  const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(data.path)

  return publicUrlData.publicUrl
}
