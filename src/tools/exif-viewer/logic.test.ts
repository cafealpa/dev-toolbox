import { expect, it } from 'vitest'
import { readMetadata } from './logic'

it('reads a camera manufacturer from a TIFF and reports an invalid container', async () => {
  // Little-endian TIFF with one ASCII Make tag ("DEVBOX", including a trailing NUL).
  const data = Uint8Array.from([73,73,42,0,8,0,0,0,1,0,15,1,2,0,7,0,0,0,26,0,0,0,0,0,0,0,68,69,86,66,79,88,0])
  expect(JSON.parse(await readMetadata(data)).Make).toBe('DEVBOX')
  await expect(readMetadata(new TextEncoder().encode('invalid'))).rejects.toThrow()
})
