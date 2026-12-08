import Papa from 'papaparse'
import { columnsOf, rowsOf, safeNumber } from '../../shared/structured/json'

export function run(input: string, options: Record<string, string> = {}) {
  const delimiter = options.delimiter === 'Tab' ? '\t' : options.delimiter === 'Semicolon' ? ';' : ','
  if (options.mode === 'JSON to CSV') {
    const parsed = JSON.parse(input, (_key, value) => typeof value === 'number' ? safeNumber(value) : value)
    const rows = rowsOf(parsed)
    const fields = columnsOf(rows)
    if (!fields.length || fields.includes('')) throw new Error('CSV requires named columns.')
    const data = rows.map(row => fields.map(key => {
      const value = Object.hasOwn(row, key) ? row[key] : null
      return typeof value === 'object' && value !== null ? JSON.stringify(value) : value
    }))
    return Papa.unparse({ fields, data }, { delimiter })
  }
  const parsed = Papa.parse<string[]>(input.replace(/^\uFEFF/, ''), { delimiter })
  if (parsed.errors.length) throw new Error(parsed.errors[0].message)
  const [header, ...rows] = parsed.data
  if (!header?.length || header.some(name => !name) || new Set(header).size !== header.length) {
    throw new Error('Use a header row with unique, nonempty column names.')
  }
  if (/(?:\r\n|[\r\n])$/.test(input)) rows.pop()
  const data = rows.map((row, index) => {
    if (row.length !== header.length) throw new Error('Column count differs from the header at record ' + (index + 2) + '.')
    return Object.fromEntries(header.map((name, column) => [name, row[column]]))
  })
  return JSON.stringify(data, null, 2)
}
