import { expect, it } from 'vitest'
import { run } from './logic'

it('produces an annotated line diff and marks missing final newlines', () => {
  const output = run('한글\nold', { revised: '한글\nnew\n' })
  expect(output).toContain('-old')
  expect(output).toContain('+new')
  expect(output).toContain('No newline at end of file')
})
it('recognizes identical and empty revisions', () => {
  expect(run('', { revised: '' })).toBe('No differences.')
  expect(run('deleted', { revised: '' })).toContain('-deleted')
})
