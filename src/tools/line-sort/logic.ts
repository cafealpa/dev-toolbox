import { readLines } from '../../shared/transforms/lines'

const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'variant' })

function compareCodePoints(left: string, right: string) {
  const rightChars = right[Symbol.iterator]()
  for (const char of left) {
    const next = rightChars.next()
    if (next.done) return 1
    const difference = char.codePointAt(0)! - next.value.codePointAt(0)!
    if (difference !== 0) return difference
  }
  return rightChars.next().done ? 0 : -1
}

export function run(input: string, options: Record<string, string>): string {
  const { lines, separator, terminated } = readLines(input)
  const compare = options.sort === 'Code point' ? compareCodePoints : collator.compare
  const direction = options.order === 'Descending' ? -1 : 1
  lines.sort((left, right) => direction * compare(left, right))
  return lines.join(separator) + (terminated ? separator : '')
}
