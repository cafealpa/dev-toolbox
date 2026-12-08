import { ChartBar } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: ChartBar,
  id: 'text-statistics',
  name: 'Text Statistics',
  category: 'Text',
  description: 'Count characters, Unicode code points, words, lines and UTF-8 bytes.',
  keywords: ['문자열 통계', 'length'],
  order: 54,
  input: 'Hello, 세계 👋',
  action: 'Count',
  run: () => import('./logic').then(module => module.run),
})
