import { describe, expect, it } from 'vitest'
import { transformBase64 } from './logic'

describe('transformBase64', () => {
  it.each(['', 'hello', '서울 🌈👩🏽‍💻', 'a\u0000b\n', '\ufeff첫 글자', 'ßİe\u0301', '😀'.repeat(12000)])('trips through both alphabets (case %#)', (input) => {
    for (const alphabet of ['standard', 'url'] as const) {
      const encoded = transformBase64(input, 'encode', alphabet)
      expect(transformBase64(encoded, 'decode', alphabet)).toBe(input)
    }
  })
  it('uses the UTF-8 wire representation', () => {
    expect(transformBase64('한글', 'encode', 'standard')).toBe('7ZWc6riA')
    expect(transformBase64('🏿', 'encode', 'standard')).toBe('8J+Pvw==')
    expect(transformBase64('🏿', 'encode', 'url')).toBe('8J-Pvw')
  })
  it.each(['Zg==', 'Zg', 'Z\ng==\t'])('accepts valid padded, unpadded and wrapped input %j', (input) => {
    expect(transformBase64(input, 'decode', 'standard')).toBe('f')
  })
  it.each(['A', 'a===', '=a', 'Zg=', 'Zh==', '%%%', 'YQ==YQ==', '8J-Pvw==', '/w=='])('rejects malformed or non-UTF-8 data %j', (input) => {
    expect(() => transformBase64(input, 'decode', 'standard')).toThrow()
  })
  it('validates the selected alphabet', () => {
    expect(() => transformBase64('8J+Pvw==', 'decode', 'url')).toThrow()
  })
})
