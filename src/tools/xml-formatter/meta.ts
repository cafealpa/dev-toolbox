import { Code } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  id: 'xml-formatter',
  sourceLanguage: 'xml',
  resultLanguage: 'xml',
  name: 'XML Formatter',
  category: 'Data',
  description: "Indent XML elements and preserve mixed text content.",
  icon: Code,
  keywords: ["xml","formatter"],
  order: 215,
  input: "<project><name>Dev Toolbox</name><local>true</local></project>",
  fields: [
    { key: 'indent', label: 'Indent size', type: 'select', value: '2', choices: ["2","4","Tab"] },
  ],
  action: 'Format XML',
  run: () => import('./logic').then(module => module.run),
})
