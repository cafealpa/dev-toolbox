import { generateBatch, randomIndex } from '../../shared/utils/random'
import { integer } from '../../shared/utils/integer'

export function run(_input: string, options: Record<string, string>) {
  const groups = ['abcdefghijklmnopqrstuvwxyz', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '0123456789']
  if (options.symbols === 'Include') groups.push('!@#$%&*+-=?_')
  const length = integer(options.length, 'Length', groups.length, 256)
  const alphabet = groups.join('')
  return generateBatch(options.count, () => {
    const chars = groups.map(group => group[randomIndex(group.length)])
    while (chars.length < length) chars.push(alphabet[randomIndex(alphabet.length)])
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randomIndex(i + 1)
      ;[chars[i], chars[j]] = [chars[j], chars[i]]
    }
    return chars.join('')
  })
}
