import { expect, it } from 'vitest'
import { run } from './logic'

it('removes whitespace around tokens but preserves literals and escapes', () => {
  expect(run(' { "한 글" : [ "a , b" , "a\\\"b", 1.00E+2 ] }\n')).toBe('{"한 글":["a , b","a\\\"b",1.00E+2]}')
})
it('preserves valid top-level scalars and rejects empty input', () => {
  expect(run('  null ')).toBe('null')
  expect(() => run('')).toThrow()
})
