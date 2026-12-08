import { ListOrdered } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: ListOrdered,
  id: 'line-sort',
  name: 'Sort Lines',
  category: 'Text',
  description: 'Sort lines alphabetically or in natural numeric order.',
  keywords: ['문자열 정렬', 'sort'],
  order: 52,
  input: 'item10\nitem2\nitem1',
  fields: [
    { key: 'order', label: 'Order', type: 'select', value: 'Ascending', choices: ['Ascending', 'Descending'] },
    { key: 'sort', label: 'Comparison', type: 'select', value: 'Natural', choices: ['Natural', 'Code point'] },
  ],
  action: 'Sort',
  run: () => import('./logic').then(module => module.run),
})
