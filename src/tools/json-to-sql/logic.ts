import { columnsOf, rowsOf, safeNumber } from '../../shared/structured/json'

class NumericLiteral {
  constructor(readonly text: string) {}
}

function identifier(name: string): string {
  if (!name || name.includes('\0')) throw new Error('SQL identifiers must be nonempty and contain no NUL characters.')
  return '"' + name.replace(/"/g, '""') + '"'
}

function literal(value: unknown): string {
  if (value === null) return 'NULL'
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE'
  if (value instanceof NumericLiteral) return value.text
  if (typeof value === 'string') {
    if (value.includes('\0')) throw new Error('PostgreSQL text cannot contain a NUL character.')
    return "E'" + value.replace(/\\/g, '\\\\').replace(/'/g, "''") + "'"
  }
  throw new Error('INSERT requires flat rows. Convert nested fields to strings or flatten them first.')
}

export function run(input: string, options: Record<string, string> = {}) {
  const parsed = JSON.parse(input, (_key: string, value: unknown, context?: { source?: string }) => {
    if (typeof value !== 'number') return value
    return new NumericLiteral(context?.source ?? String(safeNumber(value)))
  })
  const rows = rowsOf(parsed)
  if (rows.some(row => row instanceof NumericLiteral)) throw new Error('Enter an object or array of objects.')
  const keys = columnsOf(rows)
  if (!keys.length) throw new Error('At least one column is required.')
  const schema = options.schema?.trim()
  const target = (schema ? identifier(schema) + '.' : '') + identifier((options.table ?? 'records').trim())
  const values = rows.map(row => '(' + keys.map(key => Object.hasOwn(row, key) ? literal(row[key]) : 'DEFAULT').join(', ') + ')')
  return 'INSERT INTO ' + target + ' (' + keys.map(identifier).join(', ') + ')\nVALUES\n  ' + values.join(',\n  ') + ';'
}
