import type { MediaInput } from '../../shared/media/types'

export async function checksum(file: Blob, algorithm: string) {
  if (!['SHA-256', 'SHA-384', 'SHA-512'].includes(algorithm)) throw new Error('Unsupported checksum algorithm.')
  const digest = await crypto.subtle.digest(algorithm, await file.arrayBuffer())
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
}

export async function run({ files, options }: MediaInput) {
  return { text: await checksum(files[0], options.algorithm) }
}
