import { format, type SqlLanguage } from 'sql-formatter'

const dialects: Record<string, SqlLanguage> = {
  PostgreSQL: 'postgresql', MySQL: 'mysql', SQLite: 'sqlite', 'Standard SQL': 'sql',
}

export function run(input: string, options: Record<string, string> = {}) {
  if (!input.trim()) return ''
  return format(input, { language: dialects[options.dialect] ?? 'postgresql', keywordCase: 'upper', tabWidth: options.indent === '4' ? 4 : 2 })
}
