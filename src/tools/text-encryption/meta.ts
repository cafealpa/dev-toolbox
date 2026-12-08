import { LockKeyhole } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: LockKeyhole,
  id: 'text-encryption',
  name: 'Encrypt / Decrypt',
  category: 'Security',
  description: 'Encrypt text into an AES-256-GCM envelope or decrypt it with the same passphrase.',
  keywords: ['암호화', '복호화', 'PBKDF2', 'AES'],
  order: 303,
  persistence: 'memory',
  input: '',
  fields: [
    { key: 'mode', label: 'Operation', type: 'select', value: 'Encrypt', choices: ['Encrypt', 'Decrypt'] },
    { key: 'passphrase', label: 'Passphrase', type: 'password', value: '' },
  ],
  action: 'Run',
  run: () => import('./logic').then(module => module.run),
})
