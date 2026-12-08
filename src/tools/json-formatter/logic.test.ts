import { expect, it } from 'vitest'
import { run } from './logic'

it('indents arrays and objects without rounding integers or removing duplicate keys', () => {
  expect(run('{"n":9007199254740993,"n":0,"목록":[{},[]]}', {}))
    .toBe('{\n  "n": 9007199254740993,\n  "n": 0,\n  "목록": [\n    {},\n    []\n  ]\n}')
})
it('supports tabs and rejects invalid JSON', () => {
  expect(run('{"a":1}', { indent: 'Tab' })).toContain('\n\t"a"')
  expect(() => run('{', {})).toThrow()
})
