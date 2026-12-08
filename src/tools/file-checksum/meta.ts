import { FileCheck } from '@lucide/svelte'
import type { ToolMeta } from '../../shared/types'

export default {
  id: 'file-checksum',
  name: 'File Checksum',
  shortName: 'File checksum',
  category: 'File & Image',
  description: 'Compute a SHA digest of a local file.',
  icon: FileCheck,
  keywords: ["checksum","hash","sha","무결성","체크섬"],
  order: 700,
  load: () => import('./Tool.svelte'),
  persistence: 'memory',
  initial: () => ({ input: '', options: {"algorithm":"SHA-256"} }),
} satisfies ToolMeta
