import { integer } from '../../shared/utils/integer'

export function run(input: string, options: Record<string, string>) {
  const from = integer(options.from, 'Source base', 2, 36)
  const to = integer(options.to, 'Target base', 2, 36)
  const raw = input.trim().toLowerCase()
  const magnitude = raw.replace(/^[+-]/, '')
  if (!/^[0-9a-z]+$/.test(magnitude)) throw new Error('Enter an integer using digits in the selected base.')
  let value = 0n
  for (const char of magnitude) {
    const digit = parseInt(char, 36)
    if (digit >= from) throw new Error('Input contains a digit outside the source base.')
    value = value * BigInt(from) + BigInt(digit)
  }
  return (raw.startsWith('-') ? -value : value).toString(to).toUpperCase()
}
