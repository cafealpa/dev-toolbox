import { expect, it } from 'vitest'
import { run } from './logic'

it('quotes identifiers and text, preserves large numbers and handles missing columns', () => {
  const sql = run('[{"a\\"b":"O\'Brien\\\\x","id":9007199254740993},{"id":2,"ok":true}]', { schema: '매장', table: 'order' })
  expect(sql).toContain('INSERT INTO "매장"."order" ("a""b", "id", "ok")')
  expect(sql).toContain("(E'O''Brien\\\\x', 9007199254740993, DEFAULT)")
  expect(sql).toContain('(DEFAULT, 2, TRUE)')
})
it('rejects NUL, nested data, blank names and scalar roots', () => {
  for (const raw of ['123', '[12]', '{"a":[1]}', '{"a":"\\u0000"}', '{}']) expect(() => run(raw, {})).toThrow()
  expect(() => run('{"a":null}', { table: ' ' })).toThrow()
})
