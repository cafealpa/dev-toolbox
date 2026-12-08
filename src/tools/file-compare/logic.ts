import type { MediaInput } from '../../shared/media/types'

const CHUNK = 1024 * 1024

export async function firstDifference(left: Blob, right: Blob, signal?: AbortSignal): Promise<number | null> {
  const sharedSize = Math.min(left.size, right.size)
  for (let offset = 0; offset < sharedSize; offset += CHUNK) {
    signal?.throwIfAborted()
    const end = Math.min(offset + CHUNK, sharedSize)
    const [a, b] = await Promise.all([left.slice(offset, end).arrayBuffer(), right.slice(offset, end).arrayBuffer()])
    const rightBytes = new Uint8Array(b)
    const index = new Uint8Array(a).findIndex((byte, i) => byte !== rightBytes[i])
    if (index !== -1) return offset + index
  }
  return left.size === right.size ? null : sharedSize
}

export async function run({ files: [left, right], signal }: MediaInput) {
  const diff = await firstDifference(left, right, signal)
  const summary = diff === null ? 'Files are identical.' : 'Files differ at byte offset ' + diff + ' (zero-based).'
  return { text: summary + '\n' + left.name + ': ' + left.size + ' bytes\n' + right.name + ': ' + right.size + ' bytes' }
}
