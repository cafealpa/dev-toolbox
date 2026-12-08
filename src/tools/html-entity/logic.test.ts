import { expect, it } from 'vitest'
import { run } from './logic'

it('round trips entity names, numeric references and markup as text', () => {
  const input = '<a title="A & B">한글😀</a>'
  const encoded = run(input, { mode: 'Encode' })
  expect(encoded).toContain('&lt;')
  expect(run(encoded, { mode: 'Decode' })).toBe(input)
  expect(run('&eacute;&#x1F680;', { mode: 'Decode' })).toBe('é🚀')
  expect(run('', {})).toBe('')
})
