export const formats = [
  { id: 'camel', name: 'camelCase', glyph: 'aA', color: 'purple' },
  { id: 'snake', name: 'snake_case', glyph: 'a_', color: 'green' },
  { id: 'pascal', name: 'PascalCase', glyph: 'Aa', color: 'blue' },
  { id: 'kebab', name: 'kebab-case', glyph: 'a-', color: 'amber' },
  { id: 'constant', name: 'CONSTANT_CASE', glyph: 'A_', color: 'rose' },
  { id: 'dot', name: 'dot.case', glyph: 'a.', color: 'teal' },
  { id: 'title', name: 'Title Case', glyph: 'Tt', color: 'purple' },
  { id: 'lower', name: 'lowercase', glyph: 'aa', color: 'blue' },
  { id: 'upper', name: 'UPPERCASE', glyph: 'AA', color: 'amber' },
] as const

export type FormatId = (typeof formats)[number]['id']

function capitalize(word: string): string {
  return word.replace(/^./u, (first) => first.toUpperCase())
}

function convertLine(input: string): Record<FormatId, string> {
  const words = input.normalize('NFC')
    .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, '$1 $2')
    .replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2')
    .match(/\p{L}[\p{L}\p{M}]*|\p{N}+/gu)
    ?.map((word) => word.toLowerCase()) ?? []
  const capitalized = words.map(capitalize)
  return {
    camel: (words[0] ?? '') + capitalized.slice(1).join(''),
    snake: words.join('_'),
    pascal: capitalized.join(''),
    kebab: words.join('-'),
    constant: words.join('_').toUpperCase(),
    dot: words.join('.'),
    title: capitalized.join(' '),
    lower: input.toLowerCase(),
    upper: input.toUpperCase(),
  }
}

export function convertCase(input: string): Record<FormatId, string> {
  const parts = input.split(/(\r\n|[\r\n\u2028\u2029])/u)
  const result = convertLine(parts[0])
  for (let i = 1; i < parts.length; i += 2) {
    const separator = parts[i]
    const line = convertLine(parts[i + 1])
    for (const { id } of formats) result[id] += separator + line[id]
  }
  return result
}
