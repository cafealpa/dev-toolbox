import { Link2 } from '@lucide/svelte'
import type { ToolMeta } from '../../shared/types'

export default {
  id: 'url-encoder',
  name: 'URL Encoder / Decoder',
  shortName: 'URL Codec',
  category: 'Encoding',
  description: 'Encode or decode a URL and its individual components.',
  icon: Link2,
  keywords: ['url', 'uri', 'percent', 'encodeURIComponent', 'query', 'utf-8', '주소'],
  order: 20,
  load: () => import('./Tool.svelte'),
  persistence: 'local',
  initial: () => ({ input: 'hello world & friends', options: { direction: 'encode', type: 'component' } }),
} satisfies ToolMeta
