import { expect, it } from 'vitest'
import { run } from './logic'

it('encodes UTF-8 and decodes whitespace separated hex without dropping the BOM', () => {
  expect(run('한', {})).toBe('ed959c')
  expect(run('ef bb bf eD 95 9C', { mode: 'Decode' })).toBe('\uFEFF한')
  expect(run(run('🧰', {}), { mode: 'Decode' })).toBe('🧰')
  expect(run('', { mode: 'Decode' })).toBe('')
})
it.each(['A', '00Z1', 'F0FF'])('rejects malformed bytes %s', value => {
  expect(() => run(value, { mode: 'Decode' })).toThrow()
})
