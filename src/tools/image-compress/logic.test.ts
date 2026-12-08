import { expect, it } from 'vitest'
import { imageQuality } from '../../shared/media/image'

it('converts quality percentages and rejects invalid inputs', () => {
  for (const value of [1, 80, 100]) expect(imageQuality(String(value))).toBe(value / 100)
  for (const value of ['', '0', '101', 'NaN', '1.5']) expect(() => imageQuality(value)).toThrow()
})
