import { expect, it } from 'vitest'
import { checksum } from './logic'

it('hashes raw bytes, including an empty file', async () => {
  expect(await checksum(new Blob(['abc']), 'SHA-256')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
  expect(await checksum(new Blob([]), 'SHA-256')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855')
  await expect(checksum(new Blob([]), 'invalid')).rejects.toThrow()
})
