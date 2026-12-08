import { Table } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  id: 'csv-converter',
  sourceLanguage: options => options.mode === 'JSON to CSV' ? 'json' : 'text',
  resultLanguage: options => options.mode === 'JSON to CSV' ? 'text' : 'json',
  name: 'CSV Converter',
  category: 'Data',
  description: "Convert header-based CSV and JSON object arrays.",
  icon: Table,
  keywords: ["csv","converter"],
  order: 225,
  input: "name,language\nToolbox,TypeScript",
  fields: [
    { key: 'mode', label: 'Direction', type: 'select', value: 'CSV to JSON', choices: ["CSV to JSON","JSON to CSV"] },
    { key: 'delimiter', label: 'Delimiter', type: 'select', value: 'Comma', choices: ["Comma","Semicolon","Tab"] },
  ],
  action: 'Convert',
  run: () => import('./logic').then(module => module.run),
})
