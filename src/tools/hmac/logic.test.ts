import { expect, it } from 'vitest'
import { run } from './logic'

it('matches the HMAC-SHA256 test vector and rejects empty keys', async () => {
  expect(await run('The quick brown fox jumps over the lazy dog', { algorithm: 'SHA-256', key: 'key' }))
    .toBe('f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8')
  await expect(run('한글', { algorithm: 'SHA-256', key: '' })).rejects.toThrow()
})
