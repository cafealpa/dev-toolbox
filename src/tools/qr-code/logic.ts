import QRCode from 'qrcode'
import { canvasBlob } from '../../shared/media/image'
import type { MediaInput } from '../../shared/media/types'

export function qrOptions(scaleText: string, correction: string) {
  const scale = Number(scaleText)
  if (!Number.isInteger(scale) || scale < 2 || scale > 16) throw new Error('Choose a module size from 2 to 16 pixels.')
  if (correction !== 'L' && correction !== 'M' && correction !== 'Q' && correction !== 'H') throw new Error('Choose an error correction level.')
  return { scale, margin: 4, errorCorrectionLevel: correction } as const
}

export async function run({ input, options }: MediaInput) {
  if (!input) throw new Error('Enter text to encode.')
  const settings = qrOptions(options.scale, options.correction)
  let canvas: HTMLCanvasElement
  try { canvas = await QRCode.toCanvas(input, settings) }
  catch { throw new Error('Text exceeds QR code capacity at this error correction level.') }
  const blob = await canvasBlob(canvas, 'image/png')
  return { image: { blob, filename: 'qr-code.png', width: canvas.width, height: canvas.height } }
}
