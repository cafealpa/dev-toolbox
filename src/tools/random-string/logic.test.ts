import { expect, it } from 'vitest'
import { run } from './logic'

it('counts Unicode code points and validates the alphabet and length', () => {
  expect(run('', { count:'2', length:'3', alphabet:'🚀🚀' })).toBe('🚀🚀🚀\n🚀🚀🚀')
  expect(() => run('', {count:'1', length:'5', alphabet:''})).toThrow()
  expect(() => run('', {count:'1', length:'1.5', alphabet:'abc'})).toThrow()
})
