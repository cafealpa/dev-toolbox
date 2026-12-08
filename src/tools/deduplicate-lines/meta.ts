import { ListFilter } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: ListFilter,
  id: 'deduplicate-lines',
  name: 'Remove Duplicate Lines',
  category: 'Text',
  description: 'Keep the first occurrence of each line in its original order.',
  keywords: ['중복 제거', 'unique'],
  order: 53,
  input: 'apple\nbanana\napple',
  fields: [
    { key: 'comparison', label: 'Compare lines', type: 'select', value: 'Exact', choices: ['Exact', 'Ignore case', 'Trim whitespace'] },
  ],
  action: 'Remove duplicates',
  run: () => import('./logic').then(module => module.run),
})
