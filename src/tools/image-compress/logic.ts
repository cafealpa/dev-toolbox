import type { MediaInput } from '../../shared/media/types'
import { imageQuality, renderImage } from '../../shared/media/image'

export async function run({ files: [file], options, signal }: MediaInput) {
  const format = options.format
  if (format !== 'JPEG' && format !== 'WebP') throw new Error('Choose JPEG or WebP for quality-based compression.')
  const result = await renderImage(file, format, imageQuality(options.quality), signal)
  const bytes = result.image!.blob.size
  const difference = ((bytes - file.size) / file.size) * 100
  const change = difference === 0 ? 'same size' : Math.abs(difference).toFixed(1) + '% ' + (difference > 0 ? 'larger' : 'smaller')
  return { ...result, text: 'Original: ' + file.size.toLocaleString() + ' bytes · Output: ' + bytes.toLocaleString() + ' bytes (' + change + ')' }
}
