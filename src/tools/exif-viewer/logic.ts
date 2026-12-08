import exifr from 'exifr'
import type { MediaInput } from '../../shared/media/types'

export async function readMetadata(source: Blob | Uint8Array) {
  let tags: Record<string, unknown> | undefined
  try {
    tags = await exifr.parse(source, { exif: true, gps: true, xmp: false, icc: false, iptc: false, jfif: false, ihdr: false })
  } catch { throw new Error('Could not read metadata. Choose a valid JPEG, TIFF, or PNG image.') }
  return tags && Object.keys(tags).length ? JSON.stringify(tags, null, 2) : 'No EXIF metadata found.'
}

export async function run({ files }: MediaInput) {
  return { text: await readMetadata(files[0]) }
}
