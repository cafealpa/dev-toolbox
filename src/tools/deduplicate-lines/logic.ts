import { readLines } from '../../shared/transforms/lines'

export function run(input: string, options: Record<string, string>): string {
  const { lines, separator, terminated } = readLines(input)
  const seen = new Set<string>()
  const result = lines.filter(line => {
    let key = line
    if (options.comparison === 'Ignore case') key = line.toLowerCase()
    if (options.comparison === 'Trim whitespace') key = line.trim()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
  return result.join(separator) + (terminated ? separator : '')
}
