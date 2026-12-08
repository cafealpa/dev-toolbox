import { Images } from '@lucide/svelte'
import type { ToolMeta } from '../../shared/types'

export default {
  id: 'image-format',
  name: 'Image Format Converter',
  shortName: 'Image format',
  category: 'File & Image',
  description: 'Export a decoded image as PNG, JPEG, or WebP.',
  icon: Images,
  keywords: ["convert","png","jpeg","webp","이미지 포맷 변환"],
  order: 740,
  load: () => import('./Tool.svelte'),
  persistence: 'memory',
  initial: () => ({ input: '', options: {"format":"PNG"} }),
} satisfies ToolMeta
