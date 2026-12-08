import { expect, it } from 'vitest'
import QRCode from 'qrcode'
import { qrOptions } from './logic'

it('encodes Unicode and keeps the four-module quiet zone', () => {
  const options = qrOptions('4', 'H')
  expect(options.margin).toBe(4)
  expect(QRCode.create('한글 🧰', options).modules.size).toBeGreaterThanOrEqual(21)
  expect(() => qrOptions('0','H')).toThrow()
  expect(() => qrOptions('4','unknown')).toThrow()
})
