import { expect, it } from 'vitest'
import { run } from './logic'

it('round trips milliseconds and floors seconds before the Unix epoch', () => {
  const iso = run('-1', { direction:'Unix to ISO date', unit:'Milliseconds' })
  expect(iso).toBe('1969-12-31T23:59:59.999Z')
  expect(run(iso, { direction:'ISO date to Unix', unit:'Milliseconds' })).toBe('-1')
  expect(run(iso, { direction:'ISO date to Unix', unit:'Seconds' })).toBe('-1')
  expect(run('1970-01-01T09:00:00+09:00', { direction:'ISO date to Unix', unit:'Seconds' })).toBe('0')
  expect(() => run('3.3', { direction:'Unix to ISO date', unit:'Seconds' })).toThrow()
})
