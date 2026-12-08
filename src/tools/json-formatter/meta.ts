import { Braces } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  id: 'json-formatter',
  sourceLanguage: 'json',
  resultLanguage: 'json',
  name: 'JSON Formatter',
  category: 'Data',
  description: "Indent JSON while preserving numeric literals and key order.",
  icon: Braces,
  keywords: ["json","formatter"],
  order: 200,
  input: "{\"project\":\"Dev Toolbox\",\"enabled\":true}",
  fields: [
    { key: 'indent', label: 'Indent size', type: 'select', value: '2', choices: ["2","4","Tab"] },
  ],
  action: 'Format JSON',
  run: () => import('./logic').then(module => module.run),
})
