import { expect, it } from 'vitest'
import { firstDifference } from './logic'

it('distinguishes equal content, a common prefix, and changes beyond the first chunk', async () => {
  expect(await firstDifference(new Blob(['🧰']), new Blob(['🧰']))).toBeNull()
  expect(await firstDifference(new Blob(['a']), new Blob(['abc']))).toBe(1)
  const prefix = new Uint8Array(1024 * 1024)
  expect(await firstDifference(new Blob([prefix, 'a']), new Blob([prefix, 'b']))).toBe(prefix.length)
})
