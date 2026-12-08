import { expect, it } from 'vitest'
import { run } from './logic'

it('round trips quotes, control characters, backslashes, and Unicode', () => {
  for (const value of ['', '\t\n"🚀"\\\u0000', '\\n']) {
    const encoded = run(value, {})
    expect(run(encoded, { mode: 'Unescape' })).toBe(value)
  }
  expect(run('\n', {})).toBe('\\n')
  expect(() => run('\\q', { mode: 'Unescape' })).toThrow()
})
