import { Binary } from '@lucide/svelte'
import type { ToolMeta } from '../../shared/types'

export default {
  id: 'base64',
  name: 'Base64 Encoder / Decoder',
  shortName: 'Base64 Codec',
  category: 'Encoding',
  description: 'Convert UTF-8 text to and from Base64 or Base64URL.',
  icon: Binary,
  keywords: ['base64url', 'alphabet', 'padding', 'unicode', 'utf-8', '인코딩'],
  order: 30,
  load: () => import('./Tool.svelte'),
  persistence: 'local',
  initial: () => ({ input: 'Hello, world!', options: { direction: 'encode', type: 'standard' } }),
} satisfies ToolMeta
