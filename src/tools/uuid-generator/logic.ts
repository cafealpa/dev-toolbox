import { generateBatch } from '../../shared/utils/random'

export function run(_input: string, options: Record<string, string>) {
  return generateBatch(options.count, () => crypto.randomUUID())
}
