import { expect, it } from 'vitest'
import { run } from './logic'

it('preserves large integers, signs, zero, and validates each digit', () => {
  expect(run('-FFFFFFFFFFFFFFFF', {from:'16', to:'10'})).toBe('-18446744073709551615')
  expect(run('35', {from:'10', to:'36'})).toBe('Z')
  expect(run('0', {from:'2', to:'8'})).toBe('0')
  expect(() => run('102', {from:'2', to:'16'})).toThrow()
  expect(() => run('', {from:'2', to:'16'})).toThrow()
})
