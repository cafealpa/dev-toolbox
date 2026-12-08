import { expect, it } from 'vitest'
import { run } from './logic'

it('unifies array samples and expresses missing, null and nested fields', () => {
  const ts = run('[{"x":1,"n":[{"my key":true}]},{"x":null,"유형":[]}]', { name: 'Sample' })
  expect(ts).toContain('export interface Sample')
  expect(ts).toContain('x: number | null;')
  expect(ts).toContain('n?: Array<{\n    "my key": boolean;')
  expect(ts).toContain('"유형"?: Array<unknown>;')
})
it('rejects invalid names and scalar roots', () => {
  expect(() => run('[]', {})).toThrow()
  expect(() => run('{"x":1}', { name: 'bad name' })).toThrow()
})
