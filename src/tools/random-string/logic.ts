import { generateBatch, randomIndex } from '../../shared/utils/random'
import { integer } from '../../shared/utils/integer'

export function run(_input: string, options: Record<string, string>) {
  const alphabet = [...new Set(options.alphabet)]
  if (!alphabet.length) throw new Error('Enter at least one character in the alphabet.')
  const length = integer(options.length, 'Length', 1, 4096)
  return generateBatch(options.count, () => Array.from({ length }, () => alphabet[randomIndex(alphabet.length)]).join(''))
}
