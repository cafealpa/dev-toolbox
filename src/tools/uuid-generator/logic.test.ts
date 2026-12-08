import { expect, it } from 'vitest'
import { run } from './logic'

it('generates distinct UUID v4 values and rejects invalid batch sizes', () => {
  const ids = run('', { count: '8' }).split('\n')
  expect(new Set(ids).size).toBe(8)
  for (const id of ids) expect(id).toMatch(/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/)
  expect(() => run('', { count: '-1' })).toThrow()
})
