import { columnsOf, rowsOf } from './json'

export type Kind = 'string' | 'boolean' | 'number' | 'null' | 'array' | 'object'

export function kindOf(value: unknown): Kind {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  return typeof value as Kind
}

export function sampleFields(rows: Record<string, unknown>[]) {
  return columnsOf(rows).map(key => {
    const present = rows.filter(row => Object.hasOwn(row, key))
    return { key, optional: present.length !== rows.length, values: present.map(row => row[key]) }
  })
}

export function readSamples(input: string) {
  return rowsOf(JSON.parse(input))
}

export function rootName(name: string | undefined, fallback: string) {
  const value = name?.trim() || fallback
  if (!/^[A-Z][A-Za-z0-9_]*$/.test(value)) throw new Error('Use a root type name starting with an uppercase ASCII letter.')
  return value
}
