import { Languages } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: Languages,
  id: 'unicode-escape',
  name: 'Unicode Converter',
  category: 'Encoding',
  description: 'Convert text to Unicode U+ notation or UTF-16 escape sequences and back.',
  keywords: ['유니코드', 'utf16'],
  order: 101,
  input: 'Hello 한글 🚀',
  fields: [
    { key: 'mode', label: 'Operation', type: 'select', value: 'Encode', choices: ['Encode', 'Decode'] },
    { key: 'notation', label: 'Notation', type: 'select', value: 'U+ code points', choices: ['U+ code points', 'UTF-16 escapes'] },
  ],
  action: 'Convert',
  run: () => import('./logic').then(module => module.run),
})
