import { expect, it } from 'vitest'
import { createHash } from 'node:crypto'
import { run } from './logic'

it('matches the empty SHA-256 digest', async () => {
  expect(await run('', { algorithm: 'SHA-256' })).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855')
})
it('hashes UTF-8 using the selected digest', async () => {
  expect(await run('한글🧰', { algorithm: 'SHA-512' })).toBe(createHash('sha512').update('한글🧰').digest('hex'))
})
