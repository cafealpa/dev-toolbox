import { expect, it } from 'vitest'
import { run } from './logic'

it('indents nested elements and keeps mixed text content together', () => {
  expect(run('<root><p>안녕 <b>XML</b>!</p><empty/></root>', {}))
    .toBe('<root>\n  <p>안녕 <b>XML</b>!</p>\n  <empty/>\n</root>')
})
it('rejects unclosed elements and empty input', () => {
  expect(() => run('<root><x></root>', {})).toThrow()
  expect(() => run('', {})).toThrow()
})
