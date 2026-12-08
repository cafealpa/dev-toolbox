import { hex } from '../../shared/transforms/bytes'

export function run(input: string, options: Record<string, string>): string {
  if (options.mode !== 'Decode') return hex(new TextEncoder().encode(input))
  const compact = input.replace(/\s/g, '')
  if (!/^(?:[\da-f]{2})*$/i.test(compact)) throw new Error('Enter two hexadecimal digits per byte.')
  const bytes = Uint8Array.from(compact.match(/../g) ?? [], pair => parseInt(pair, 16))
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
  } catch {
    throw new Error('These bytes do not represent valid UTF-8 text.')
  }
}
