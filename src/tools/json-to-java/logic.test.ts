import { expect, it } from 'vitest'
import { run } from './logic'

it('generates nested types, lists and collision-safe mapped keys', () => {
  const dto = run('{"class":1,"first-name":"가","first_name":null,"items":[{"id":1},{"active":true}]}', { name: 'Profile' })
  expect(dto).toContain('public class Profile')
  expect(dto).toContain('JsonProperty("class")')
  expect(dto).toContain('java.lang.Long class_;')
  expect(dto).toContain('java.lang.Object first_name2;')
  expect(dto).toContain('java.util.List<NestedItemsItem> items;')
  expect(dto).toContain('public static class NestedItemsItem')
  expect(dto).toContain('java.lang.Boolean active;')
})
it('falls back for mixed samples and rejects invalid roots', () => {
  expect(run('[{"x":2},{"x":"2"}]', {})).toContain('java.lang.Object x;')
  expect(() => run('false', {})).toThrow()
})
