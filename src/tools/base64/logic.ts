export type Base64Alphabet = 'standard' | 'url'
export type Base64Direction = 'encode' | 'decode'

function encodeBytes(bytes: Uint8Array): string {
  const chunks: string[] = []
  for (let start = 0; start < bytes.length; start += 8192) {
    chunks.push(String.fromCharCode(...bytes.subarray(start, start + 8192)))
  }
  return btoa(chunks.join(''))
}

function decodeText(input: string, alphabet: Base64Alphabet): string {
  const compact = input.replace(/[\t\n\r ]/g, '')
  const allowed = alphabet === 'url' ? /^[\w-]*={0,2}$/ : /^[A-Za-z0-9+/]*={0,2}$/
  if (!allowed.test(compact)) throw new Error('Invalid alphabet or padding.')
  const normalized = compact.replace(/-/g, '+').replace(/_/g, '/')
  const unpadded = normalized.replace(/=+$/, '')
  const padded = unpadded.padEnd(Math.ceil(unpadded.length / 4) * 4, '=')
  if (unpadded.length % 4 === 1 || (normalized.includes('=') && normalized !== padded)) {
    throw new Error('Invalid Base64 length or padding.')
  }
  const binary = atob(padded)
  if (btoa(binary) !== padded) throw new Error('Invalid Base64 trailing bits.')
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
}

export function transformBase64(input: string, direction: Base64Direction, alphabet: Base64Alphabet): string {
  if (direction === 'decode') return decodeText(input, alphabet)
  const encoded = encodeBytes(new TextEncoder().encode(input))
  return alphabet === 'url' ? encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : encoded
}
