import { expect, it } from 'vitest'
import { fitImage } from '../../shared/media/image'

it('preserves portrait, landscape and extreme aspect ratios within the requested box', () => {
  expect(fitImage(800, 400, 300, 200)).toEqual({ width: 300, height: 150 })
  expect(fitImage(100, 300, 200, 200)).toEqual({ width: 67, height: 200 })
  expect(fitImage(10000, 1, 10, 10)).toEqual({ width: 10, height: 1 })
  expect(() => fitImage(100, 100, -1, 10)).toThrow()
})
