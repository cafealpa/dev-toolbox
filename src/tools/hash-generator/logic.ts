import { hex } from '../../shared/transforms/bytes'

export async function run(input: string, options: Record<string, string>) {
  const digest = await crypto.subtle.digest(options.algorithm, new TextEncoder().encode(input))
  return hex(new Uint8Array(digest))
}
