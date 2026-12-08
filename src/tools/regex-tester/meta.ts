import { Regex } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: Regex,
  id: 'regex-tester',
  name: 'Regex Tester',
  category: 'Text',
  description: 'Find JavaScript regular expression matches, offsets and capture groups.',
  keywords: ['정규식', 'match'],
  order: 51,
  input: 'Order 18, order 52',
  fields: [
    { key: 'pattern', label: 'Pattern', type: 'text', value: 'order (\\d+)' },
    { key: 'flags', label: 'Flags', type: 'text', value: 'gi' },
  ],
  action: 'Test pattern',
  run: () => import('./logic').then(module => module.run),
})
