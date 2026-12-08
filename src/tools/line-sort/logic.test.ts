import { expect, it } from 'vitest'
import { run } from './logic'

it('sorts naturally with line endings, duplicates, and internal empty lines', () => {
  expect(run('item10\r\nitem2\r\n\r\nitem2\r\n', {})).toBe('\r\nitem2\r\nitem2\r\nitem10\r\n')
  expect(run('', {})).toBe('')
})
it('sorts supplementary code points after BMP characters in code point mode', () => {
  expect(run('\uE000\n😀\n한', { order: 'Descending', sort: 'Code point' })).toBe('😀\n\uE000\n한')
})
