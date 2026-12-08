import { FileDiff } from '@lucide/svelte'
import type { ToolMeta } from '../../shared/types'

export default {
  id: 'file-compare',
  name: 'File Compare',
  shortName: 'File compare',
  category: 'File & Image',
  description: 'Compare two files byte by byte and locate their first difference.',
  icon: FileDiff,
  keywords: ["binary","diff","파일 비교"],
  order: 710,
  load: () => import('./Tool.svelte'),
  persistence: 'memory',
  initial: () => ({ input: '', options: {} }),
} satisfies ToolMeta
