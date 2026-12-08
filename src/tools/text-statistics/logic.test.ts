import { expect, it } from 'vitest'
import { run } from './logic'

it('separates visible characters, code points and UTF-8 byte counts', () => {
  const stats = JSON.parse(run('👩‍💻\r\n한'))
  expect(stats).toMatchObject({ characters: 3, codePoints: 6, utf16CodeUnits: 8, lines: 2, utf8Bytes: 16, words: 1 })
})
it('counts an empty document and a trailing blank line', () => {
  expect(JSON.parse(run('')).lines).toBe(0)
  expect(JSON.parse(run('Hi\n')).lines).toBe(2)
})
