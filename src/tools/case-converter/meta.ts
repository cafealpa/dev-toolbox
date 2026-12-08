import { CaseSensitive } from '@lucide/svelte'
import type { ToolMeta } from '../../shared/types'

export default {
  id: 'case-converter',
  name: 'Case Converter',
  category: 'Text',
  description: 'Convert one identifier per line. Blank lines are preserved.',
  icon: CaseSensitive,
  keywords: ['camel', 'snake', 'pascal', 'kebab', 'case', 'naming', 'identifier', '대소문자'],
  order: 10,
  load: () => import('./Tool.svelte'),
  persistence: 'local',
  initial: () => ({ input: 'getUserProfileData', options: {} }),
} satisfies ToolMeta
