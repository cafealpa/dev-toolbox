import type { MediaInput } from '../../shared/media/types'
import { outputFormat, renderImage } from '../../shared/media/image'

export function run({ files, options, signal }: MediaInput) {
  return renderImage(files[0], outputFormat(options.format), 0.92, signal,
    { width: Number(options.width), height: Number(options.height) })
}
