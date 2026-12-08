import { kindOf, readSamples, rootName, sampleFields } from '../../shared/structured/schema'

function objectType(rows: Record<string, unknown>[], depth: number): string {
  const indent = '  '.repeat(depth)
  const fields = sampleFields(rows).map(({ key, optional, values }) => {
    const property = /^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key)
    return indent + '  ' + property + (optional ? '?' : '') + ': ' + infer(values, depth + 1) + ';'
  })
  return fields.length ? '{\n' + fields.join('\n') + '\n' + indent + '}' : '{}'
}

function infer(values: unknown[], depth: number): string {
  const kinds = [...new Set(values.map(kindOf))]
  if (!kinds.length) return 'unknown'
  return kinds.map(kind => {
    if (kind === 'object') {
      const rows = values.filter(value => kindOf(value) === 'object') as Record<string, unknown>[]
      return objectType(rows, depth)
    }
    if (kind === 'array') return 'Array<' + infer(values.filter(Array.isArray).flat(1), depth) + '>'
    return kind
  }).join(' | ')
}

export function run(input: string, options: Record<string, string> = {}) {
  return 'export interface ' + rootName(options.name, 'Root') + ' ' + objectType(readSamples(input), 0)
}
