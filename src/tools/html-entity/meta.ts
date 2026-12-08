import { CodeXml } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: CodeXml,
  id: 'html-entity',
  name: 'HTML Entity',
  category: 'Encoding',
  description: 'Encode text as HTML entities or decode named and numeric character references.',
  keywords: ['HTML 엔티티', 'entities'],
  order: 100,
  input: '<div title="개발">A & B</div>',
  fields: [
    { key: 'mode', label: 'Operation', type: 'select', value: 'Encode', choices: ['Encode', 'Decode'] },
  ],
  action: 'Convert',
  run: () => import('./logic').then(module => module.run),
})
