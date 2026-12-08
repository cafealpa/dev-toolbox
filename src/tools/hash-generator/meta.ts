import { Fingerprint } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: Fingerprint,
  id: 'hash-generator',
  name: 'Hash Generator',
  category: 'Security',
  description: 'Calculate a SHA digest of UTF-8 text.',
  keywords: ['해시', 'digest'],
  order: 300,
  persistence: 'memory',
  input: 'hello',
  fields: [
    { key: 'algorithm', label: 'Algorithm', type: 'select', value: 'SHA-256', choices: ['SHA-256', 'SHA-384', 'SHA-512'] },
  ],
  action: 'Hash',
  run: () => import('./logic').then(module => module.run),
})
