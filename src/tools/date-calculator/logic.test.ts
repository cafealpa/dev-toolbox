import { expect, it } from 'vitest'
import { run } from './logic'

it('uses calendar arithmetic across leap days, including negative differences', () => {
  expect(run('', {start:'2024-03-01', operation:'Add days', days:'-1'})).toBe('2024-02-29')
  expect(run('', {start:'2024-03-01', operation:'Difference in days', end:'2024-02-28'})).toBe('-2 days')
  expect(() => run('', {start:'2023-02-29', operation:'Add days', days:'0'})).toThrow()
})
