import { Scaling } from '@lucide/svelte'
import type { ToolMeta } from '../../shared/types'

export default {
  id: 'image-resize',
  name: 'Image Resizer',
  shortName: 'Resize image',
  category: 'File & Image',
  description: 'Fit an image within a pixel box while preserving its aspect ratio.',
  icon: Scaling,
  keywords: ["resize","dimensions","이미지 리사이즈"],
  order: 720,
  load: () => import('./Tool.svelte'),
  persistence: 'memory',
  initial: () => ({ input: '', options: {"width":"1280","height":"720","format":"PNG"} }),
} satisfies ToolMeta
