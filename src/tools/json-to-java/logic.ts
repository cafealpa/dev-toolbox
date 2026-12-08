import { kindOf, readSamples, rootName, sampleFields } from '../../shared/structured/schema'

const reserved = new Set((
  'abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for ' +
  'goto if implements import instanceof int interface long native new package private protected public return short static strictfp super ' +
  'switch synchronized this throw throws transient try void volatile while true false null _'
).split(' '))

function identifier(key: string): string {
  let name = key.replace(/[^A-Za-z0-9_$]/g, '_') || 'field'
  if (!/^[A-Za-z_$]/.test(name)) name = '_' + name
  return reserved.has(name) ? name + '_' : name
}

function unique(proposed: string, names: Set<string>): string {
  let name = proposed
  for (let suffix = 2; names.has(name); suffix++) name = proposed + suffix
  names.add(name)
  return name
}

export function run(input: string, options: Record<string, string> = {}) {
  const root = rootName(options.name, 'RootDto')
  const typeNames = new Set([root])
  const nested: string[] = []

  function infer(values: unknown[], hint: string): string {
    const nonNull = values.filter(value => value !== null)
    const kinds = [...new Set(nonNull.map(kindOf))]
    if (kinds.length !== 1) return 'java.lang.Object'
    switch (kinds[0]) {
      case 'string': return 'java.lang.String'
      case 'boolean': return 'java.lang.Boolean'
      case 'number': return nonNull.every(value => Number.isSafeInteger(value)) ? 'java.lang.Long' : 'java.math.BigDecimal'
      case 'array': return 'java.util.List<' + infer(nonNull.flat(1), hint + 'Item') + '>'
      case 'object': {
        const name = unique('Nested' + hint, typeNames)
        const fields = members(nonNull as Record<string, unknown>[], '    ')
        nested.push('  public static class ' + name + ' {\n' + fields + '  }')
        return name
      }
      default: return 'java.lang.Object'
    }
  }

  function members(rows: Record<string, unknown>[], indent: string): string {
    const names = new Set<string>()
    return sampleFields(rows).map(({ key, values }) => {
      const field = unique(identifier(key), names)
      const hint = field.charAt(0).toUpperCase() + field.slice(1)
      const type = infer(values, hint)
      const renamed = field === key ? '' : indent + '@com.fasterxml.jackson.annotation.JsonProperty(' + JSON.stringify(key) + ')\n'
      return renamed + indent + 'public ' + type + ' ' + field + ';\n'
    }).join('')
  }

  const fields = members(readSamples(input), '  ')
  return 'public class ' + root + ' {\n' + fields + (nested.length ? '\n' + nested.join('\n\n') + '\n' : '') + '}'
}
