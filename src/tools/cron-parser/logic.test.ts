import { expect, it } from 'vitest'
import { run } from './logic'

it('shows the next five UTC instants including a DST transition', () => {
  const lines = run('0 9 * * *', { zone: 'America/New_York', start: '2024-03-09T13:00:00Z' }).split('\n')
  expect(lines).toHaveLength(5)
  expect(lines[0]).toContain('2024-03-09T14:00:00.000Z')
  expect(lines[1]).toContain('2024-03-10T13:00:00.000Z')
})
it('rejects incomplete expressions, invalid zones and ambiguous timestamps', () => {
  expect(() => run('* *', {})).toThrow()
  expect(() => run('99 * * * *', {})).toThrow()
  expect(() => run('* * * * *', { zone: 'Mars/Base' })).toThrow()
  expect(() => run('* * * * *', { start: '2024-01-01' })).toThrow()
})
