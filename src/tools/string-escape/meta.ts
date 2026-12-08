import { Braces } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: Braces,
  id: 'string-escape',
  name: 'Escape / Unescape',
  category: 'Encoding',
  description: 'Escape or unescape JSON string contents without the outer quotation marks.',
  keywords: ['이스케이프', 'unescape'],
  order: 103,
  input: 'He said "hello".\nNext line.',
  fields: [
    { key: 'mode', label: 'Operation', type: 'select', value: 'Escape', choices: ['Escape', 'Unescape'] },
  ],
  action: 'Convert',
  run: () => import('./logic').then(module => module.run),
})
