import { expect, it } from 'vitest'
import { outputFormat } from '../../shared/media/image'

it('accepts the three supported encoders and rejects unknown formats', () => {
  for (const format of ['PNG', 'JPEG', 'WebP']) expect(outputFormat(format)).toBe(format)
  expect(() => outputFormat('GIF')).toThrow()
})
