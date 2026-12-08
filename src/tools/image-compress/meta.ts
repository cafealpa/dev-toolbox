import { ImageDown } from '@lucide/svelte'
import type { ToolMeta } from '../../shared/types'

export default {
  id: 'image-compress',
  name: 'Image Compressor',
  shortName: 'Compress image',
  category: 'File & Image',
  description: 'Adjust JPEG or WebP quality and compare the encoded file size.',
  icon: ImageDown,
  keywords: ["quality","size","이미지 압축"],
  order: 730,
  load: () => import('./Tool.svelte'),
  persistence: 'memory',
  initial: () => ({ input: '', options: {"quality":"80","format":"WebP"} }),
} satisfies ToolMeta
