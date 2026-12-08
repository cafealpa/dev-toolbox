import { expect, it } from 'vitest'
import { run } from './logic'

it('keeps the first spelling and end-of-file newline', () => {
  expect(run('서울\r\nABC\r\nabc\r\n서울\r\n', {comparison:'Ignore case'})).toBe('서울\r\nABC\r\n')
})
it('optionally trims keys while preserving the original line', () => {
  expect(run('  x \nx\nx', {comparison:'Trim whitespace'})).toBe('  x ')
  expect(run('  x \nx\nx', {})).toBe('  x \nx')
  expect(run('', {})).toBe('')
})
