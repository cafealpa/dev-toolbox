import { hex } from '../../shared/transforms/bytes'

export async function run(input: string, options: Record<string, string>) {
  if (!options.key) throw new Error('Enter a secret key.')
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(options.key), { name: 'HMAC', hash: options.algorithm }, false, ['sign'])
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(input))
  return hex(new Uint8Array(signature))
}
