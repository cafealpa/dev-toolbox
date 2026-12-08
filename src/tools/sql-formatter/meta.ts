import { Database } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  id: 'sql-formatter',
  sourceLanguage: 'sql',
  resultLanguage: 'sql',
  name: 'SQL Formatter',
  category: 'Development',
  description: "Format SQL queries using a selected dialect.",
  icon: Database,
  keywords: ["sql","formatter"],
  order: 230,
  input: "select id, name from users where active = true order by name;",
  fields: [
    { key: 'dialect', label: 'Dialect', type: 'select', value: 'PostgreSQL', choices: ["PostgreSQL","MySQL","SQLite","Standard SQL"] },
    { key: 'indent', label: 'Indent size', type: 'select', value: '2', choices: ["2","4"] },
  ],
  action: 'Format SQL',
  run: () => import('./logic').then(module => module.run),
})
