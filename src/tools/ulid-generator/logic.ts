import { generateBatch } from '../../shared/utils/random'

const alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
export function ulid(time = Date.now()): string {
  let bits = BigInt(time)
  for (const byte of crypto.getRandomValues(new Uint8Array(10))) bits = bits * 256n + BigInt(byte)
  let value = ''
  for (let i = 0; i < 26; i++) {
    value = alphabet[Number(bits & 31n)] + value
    bits >>= 5n
  }
  return value
}
export function run(_input: string, options: Record<string, string>) {
  return generateBatch(options.count, () => ulid())
}
