import { expect, it } from 'vitest'
import { run } from './logic'

it('round-trips quoted delimiters, newlines and strings with leading zeroes', () => {
  const values = [{ id: '01', name: '한;글', note: 'a\n"b"' }]
  const csv = run(JSON.stringify(values), { mode: 'JSON to CSV', delimiter: 'Semicolon' })
  expect(JSON.parse(run(csv + '\r\n', { delimiter: 'Semicolon' }))).toEqual(values)
})
it('rejects missing, duplicate or mismatched column names', () => {
  for (const csv of ['', 'a,a\n1,2', 'a,b\n1,2,3', 'a,b\n"unterminated']) expect(() => run(csv, {})).toThrow()
})
it('preserves a one-column blank record and prototype-like keys', () => {
  expect(JSON.parse(run('name\n\n', {}))).toEqual([{ name: '' }])
  expect(run('[{"__proto__":"X"},{"name":"Y"}]', { mode: 'JSON to CSV' })).toBe('__proto__,name\r\nX,\r\n,Y')
})
