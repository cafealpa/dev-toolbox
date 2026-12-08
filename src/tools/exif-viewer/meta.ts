import { Camera } from '@lucide/svelte'
import type { ToolMeta } from '../../shared/types'

export default {
  id: 'exif-viewer',
  name: 'EXIF Viewer',
  shortName: 'EXIF viewer',
  category: 'File & Image',
  description: 'Inspect local JPEG, TIFF, and PNG camera metadata, including GPS when present.',
  icon: Camera,
  keywords: ["metadata","gps","camera","EXIF 조회"],
  order: 750,
  load: () => import('./Tool.svelte'),
  persistence: 'memory',
  initial: () => ({ input: '', options: {} }),
} satisfies ToolMeta
