import { Binary } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: Binary,
  id: 'hex-encoding',
  name: 'HEX Encoder / Decoder',
  category: 'Encoding',
  description: 'Convert UTF-8 text to hexadecimal bytes and back.',
  keywords: ['16진수', 'hexadecimal', 'utf8'],
  order: 102,
  input: 'Hello 한글',
  fields: [
    { key: 'mode', label: 'Operation', type: 'select', value: 'Encode', choices: ['Encode', 'Decode'] },
  ],
  action: 'Convert',
  run: () => import('./logic').then(module => module.run),
})
