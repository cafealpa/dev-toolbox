import { FileKey } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: FileKey,
  id: 'jwt-decoder',
  name: 'JWT Decoder',
  category: 'Security',
  description: 'Inspect the header and claims of a compact JWT. Signatures are not verified.',
  keywords: ['토큰', 'claims', 'json web token'],
  order: 302,
  persistence: 'memory',
  input: 'eyJhbGciOiJub25lIn0.eyJzdWIiOiJkZW1vIn0.',
  action: 'Decode',
  run: () => import('./logic').then(module => module.run),
})
