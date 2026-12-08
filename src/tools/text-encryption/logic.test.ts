import { expect, it } from 'vitest'
import { run } from './logic'

it('round trips Unicode and empty text with randomized salt and IV', async () => {
  const passphrase = 'local test fixture'
  for (const input of ['', '\uFEFF한글🧰']) {
    const encrypted = await run(input, { passphrase, mode: 'Encrypt' })
    const next = await run(input, { passphrase, mode: 'Encrypt' })
    expect(next).not.toBe(encrypted)
    expect(encrypted.split('.')[0]).toBe('DT1')
    expect(await run(encrypted, { passphrase, mode: 'Decrypt' })).toBe(input)
  }
})
it('rejects changed ciphertext, wrong passphrases and malformed envelopes', async () => {
  const passphrase = 'unit test'
  const ciphertext = await run('text', { passphrase, mode: 'Encrypt' })
  await expect(run(ciphertext, { passphrase: 'different', mode: 'Decrypt' })).rejects.toThrow()
  const parts = ciphertext.split('.')
  parts[3] = (parts[3].startsWith('A') ? 'B' : 'A') + parts[3].slice(1)
  await expect(run(parts.join('.'), { passphrase, mode: 'Decrypt' })).rejects.toThrow()
  await expect(run('DT2.x.x.x', { passphrase, mode: 'Decrypt' })).rejects.toThrow()
  await expect(run('', { passphrase: '', mode: 'Encrypt' })).rejects.toThrow()
})
