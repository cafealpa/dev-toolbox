import { GitCompare } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: GitCompare,
  id: 'text-diff',
  name: 'Text Diff',
  category: 'Text',
  description: 'Compare the source with a revised version in a unified line diff.',
  keywords: ['차이', '비교', 'patch'],
  order: 50,
  input: 'alpha\nbeta\n',
  fields: [
    { key: 'revised', label: 'Revised text', type: 'textarea', value: 'alpha\ngamma\n' },
  ],
  action: 'Compare',
  run: () => import('./logic').then(module => module.run),
})
