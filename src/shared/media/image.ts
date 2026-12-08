import type { MediaResult } from './types'

export const rasterFiles = 'image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp'
export const imageFormats = ['PNG', 'JPEG', 'WebP'] as const
export type ImageFormat = typeof imageFormats[number]

export function outputFormat(value: string): ImageFormat {
  const format = imageFormats.find(format => format === value)
  if (!format) throw new Error('Choose a supported image format.')
  return format
}

export function imageQuality(value: string) {
  const quality = Number(value)
  if (!Number.isInteger(quality) || quality < 1 || quality > 100) throw new Error('Quality must be between 1 and 100.')
  return quality / 100
}

export function fitImage(width: number, height: number, maxWidth: number, maxHeight: number) {
  if (![maxWidth, maxHeight].every(n => Number.isSafeInteger(n) && n > 0 && n <= 16384)) {
    throw new Error('Enter whole-number dimensions from 1 to 16,384 pixels.')
  }
  const scale = Math.min(maxWidth / width, maxHeight / height)
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }
}

export async function canvasBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality))
  if (!blob || blob.type !== type) throw new Error('This browser could not encode the selected image format.')
  return blob
}

export async function renderImage(file: File, format: ImageFormat, quality: number, signal: AbortSignal,
  bounds?: { width: number; height: number }): Promise<MediaResult> {
  // Decode raster data locally. Browser image decoders apply EXIF orientation.
  let image: ImageBitmap
  try { image = await createImageBitmap(file) }
  catch { throw new Error('Choose an image format this browser can decode.') }
  try {
    signal.throwIfAborted()
    const { width, height } = bounds ? fitImage(image.width, image.height, bounds.width, bounds.height) : image
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Could not create an image canvas.')
    if (format === 'JPEG') {
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, width, height)
    }
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(image, 0, 0, width, height)
    const blob = await canvasBlob(canvas, 'image/' + format.toLowerCase(), quality)
    const filename = (file.name.replace(/\.[^.]+$/, '') || 'image') + '.' + (format === 'JPEG' ? 'jpg' : format.toLowerCase())
    return { image: { blob, filename, width, height } }
  } finally { image.close() }
}
