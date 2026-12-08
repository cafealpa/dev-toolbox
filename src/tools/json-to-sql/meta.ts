import { Database } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  id: 'json-to-sql',
  sourceLanguage: 'json',
  resultLanguage: 'sql',
  name: 'JSON to SQL INSERT',
  category: 'Development',
  description: "Generate PostgreSQL INSERT statements from flat JSON object rows.",
  icon: Database,
  keywords: ["json","to","sql"],
  order: 250,
  input: "[{\"id\":1,\"name\":\"Ada\"},{\"id\":2,\"name\":\"Lin\"}]",
  fields: [
    { key: 'table', label: 'Table name', type: 'text', value: 'users' },
    { key: 'schema', label: 'Schema (optional)', type: 'text', value: '' },
  ],
  action: 'Generate INSERT',
  run: () => import('./logic').then(module => module.run),
})
