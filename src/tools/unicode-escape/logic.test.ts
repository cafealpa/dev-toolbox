import { expect, it } from 'vitest'
import { run } from './logic'

it.each(['U+ code points', 'UTF-16 escapes'])('round trips mixed scripts using %s', notation => {
  for (const input of ['', '🚀\n한글\uFEFF', 'e\u0301']) {
    expect(run(run(input, { notation, mode: 'Encode' }), { notation, mode: 'Decode' })).toBe(input)
  }
})
it('shows the scalar value and surrogate pair distinctly and rejects malformed values', () => {
  expect(run('🚀', {})).toBe('U+1F680')
  expect(run('🚀', { notation: 'UTF-16 escapes' })).toBe('\\uD83D\\uDE80')
  expect(() => run('U+110000', { mode: 'Decode' })).toThrow()
  expect(() => run('\\u00FFoops', { mode: 'Decode', notation: 'UTF-16 escapes' })).toThrow()
})
