import { integer } from './integer'

export function randomIndex(limit: number): number {
  const bucket = 0x100000000
  const cutoff = bucket - bucket % limit
  const sample = new Uint32Array(1)
  do { crypto.getRandomValues(sample) } while (sample[0] >= cutoff)
  return sample[0] % limit
}

export function generateBatch(count: string, make: () => string): string {
  return Array.from({ length: integer(count, 'Count', 1, 100) }, make).join('\n')
}
