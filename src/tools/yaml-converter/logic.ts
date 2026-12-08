import { parseDocument, stringify } from 'yaml'
import { safeNumber } from '../../shared/structured/json'

function jsonValue(value: unknown): unknown {
  if (typeof value === 'bigint') return safeNumber(Number(value))
  if (typeof value === 'number') return safeNumber(value)
  if (Array.isArray(value)) return value.map(jsonValue)
  if (value instanceof Map) {
    const entries = Array.from(value, ([key, entry]) => {
      if (typeof key !== 'string') throw new Error('JSON object keys must be strings.')
      return [key, jsonValue(entry)]
    })
    return Object.fromEntries(entries)
  }
  return value
}

export function run(input: string, options: Record<string, string> = {}) {
  if (options.mode === 'JSON to YAML') {
    const value = JSON.parse(input, (_key, item) => typeof item === 'number' ? safeNumber(item) : item)
    return stringify(value)
  }
  if (!input.trim()) throw new Error('Enter a YAML document.')
  const doc = parseDocument(input, { intAsBigInt: true, logLevel: 'silent' })
  if (doc.errors.length) throw new Error(doc.errors.map(error => error.message).join('\n'))
  if (doc.warnings.length) throw new Error(doc.warnings[0].message)
  const parsed = doc.toJS({ mapAsMap: true, maxAliasCount: 100 })
  // JSON cannot represent cyclic YAML aliases.
  const seen = new Set<object>()
  function checkCycles(item: unknown): void {
    if (!(item instanceof Map || Array.isArray(item))) return
    if (seen.has(item)) throw new Error('Cyclic YAML references cannot be represented in JSON.')
    seen.add(item)
    for (const child of item.values()) checkCycles(child)
    seen.delete(item)
  }
  checkCycles(parsed)
  return JSON.stringify(jsonValue(parsed), null, 2)
}
