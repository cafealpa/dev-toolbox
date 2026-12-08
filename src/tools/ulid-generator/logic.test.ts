import { expect, it } from 'vitest'
import { run, ulid } from './logic'

it('uses the Crockford alphabet, a 48-bit timestamp, and fresh randomness', () => {
  const id = ulid(0)
  expect(id).toMatch(/^0000000000[0-9A-HJKMNP-TV-Z]{16}$/)
  expect(ulid(1).slice(0, 10)).toBe('0000000001')
  expect(new Set(run('', { count: '8' }).split('\n')).size).toBe(8)
})
