import { FileCode } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  id: 'yaml-converter',
  sourceLanguage: options => options.mode === 'JSON to YAML' ? 'json' : 'yaml',
  resultLanguage: options => options.mode === 'JSON to YAML' ? 'yaml' : 'json',
  name: 'YAML Converter',
  category: 'Data',
  description: "Convert between YAML and JSON documents.",
  icon: FileCode,
  keywords: ["yaml","converter"],
  order: 220,
  input: "project: Dev Toolbox\nlocal: true\n",
  fields: [
    { key: 'mode', label: 'Direction', type: 'select', value: 'YAML to JSON', choices: ["YAML to JSON","JSON to YAML"] },
  ],
  action: 'Convert',
  run: () => import('./logic').then(module => module.run),
})
