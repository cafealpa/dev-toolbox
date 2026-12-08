import { QrCode } from '@lucide/svelte'
import type { ToolMeta } from '../../shared/types'

export default {
  id: 'qr-code',
  name: 'QR Code Generator',
  shortName: 'QR code',
  category: 'File & Image',
  description: 'Turn text or a URL into a downloadable QR code.',
  icon: QrCode,
  keywords: ["qr","barcode","QR 코드"],
  order: 760,
  load: () => import('./Tool.svelte'),
  persistence: 'memory',
  initial: () => ({ input: '', options: {"scale":"8","correction":"M"} }),
} satisfies ToolMeta
