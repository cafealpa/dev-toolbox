import { expect, it } from 'vitest'
import { run } from './logic'

it('validates strict JSON values including unicode and scalar roots', () => {
  for (const value of ['null', '42', '{"한글":"🚀"}', '[]']) expect(run(value)).toBe('Valid JSON')
})
it('rejects trailing commas, empty documents and unquoted keys', () => {
  for (const value of ['[0,]', '', '{foo:3}']) expect(() => run(value)).toThrow()
})
