import { parse, formatHex, formatHex8, formatHsl, formatRgb } from 'culori'

export function run(input: string) {
  const color = parse(input.trim())
  if (!color || !['hsl', 'rgb'].includes(color.mode)) throw new Error('Enter a HEX, RGB, or HSL color.')
  const hex = color.alpha === undefined || color.alpha === 1 ? formatHex(color) : formatHex8(color)
  return [hex, formatRgb(color), formatHsl(color)].join('\n')
}
