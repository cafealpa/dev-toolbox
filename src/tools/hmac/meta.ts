import { KeyRound } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: KeyRound,
  id: 'hmac',
  name: 'HMAC',
  category: 'Security',
  description: 'Sign a UTF-8 message using a secret key and HMAC.',
  keywords: ['메시지 인증', 'keyed hash'],
  order: 301,
  persistence: 'memory',
  input: '',
  fields: [
    { key: 'algorithm', label: 'Algorithm', type: 'select', value: 'SHA-256', choices: ['SHA-256', 'SHA-384', 'SHA-512'] },
    { key: 'key', label: 'Secret key (UTF-8)', type: 'password', value: '' },
  ],
  action: 'Sign',
  run: () => import('./logic').then(module => module.run),
})
