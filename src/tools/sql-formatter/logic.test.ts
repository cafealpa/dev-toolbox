import { expect, it } from 'vitest'
import { run } from './logic'

it('formats PostgreSQL keywords and leaves quoted names and literals intact', () => {
  const sql = run('select "user", \'from 가나다\' from people where id=1;', { dialect: 'PostgreSQL' })
  expect(sql).toContain('SELECT')
  expect(sql).toContain('"user"')
  expect(sql).toContain("'from 가나다'")
  expect(sql).toMatch(/\nFROM\b/)
})
it('supports MySQL identifier quotes and blank input', () => {
  expect(run('select \u0060order\u0060 from x', { dialect: 'MySQL' })).toContain('\u0060order\u0060')
  expect(run('', {})).toBe('')
})
