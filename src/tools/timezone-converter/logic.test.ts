import { expect, it } from 'vitest'
import { run } from './logic'

it('handles date boundaries and ambiguous or nonexistent DST times explicitly', () => {
  const options = {local:'2024-01-01T00:30', from:'Asia/Seoul', to:'UTC', dst:'Reject'}
  expect(run('', options)).toBe('2023-12-31T15:30:00+00:00[UTC]')
  const overlap = {...options, local:'2024-11-03T01:30', from:'America/New_York'}
  expect(() => run('', overlap)).toThrow()
  expect(run('', {...overlap, dst:'Later'})).toContain('06:30:00')
  expect(() => run('', {...overlap, local:'2024-03-10T02:30'})).toThrow()
})
