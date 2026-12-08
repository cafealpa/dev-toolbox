import { expect, it } from 'vitest'
import { run } from './logic'

it('includes each requested class even at the minimum length', () => {
  const samples = run('', { count: '10', length: '4', symbols: 'Include' }).split('\n')
  for (const password of samples) {
    expect(password).toHaveLength(4)
    for (const group of [/[A-Z]/, /[a-z]/, /\d/, /[^a-z\d]/i]) expect(password).toMatch(group)
  }
  expect(run('', { count:'1', length:'12', symbols:'Exclude' })).toMatch(/^[a-zA-Z\d]{12}$/)
  expect(() => run('', { count: '1', length: '3', symbols: 'Include' })).toThrow()
})
