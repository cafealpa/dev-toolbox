import { expect, it, vi } from 'vitest'
import { inspectMatches } from './match'
import { run } from './logic'

it('reports UTF-16 offsets, captured groups and named captures', () => {
  const result = JSON.parse(inspectMatches('💻xy xy', '(?<first>x)(y)', 'g'))
  expect(result.count).toBe(2)
  expect(result.matches[0]).toEqual({ match: 'xy', offset: 2, captures: ['x','y'], groups: { first: 'x' } })
})
it('advances empty global matches and respects an omitted g flag', () => {
  expect(JSON.parse(inspectMatches('💻', '', 'gu')).count).toBe(2)
  expect(JSON.parse(inspectMatches('aa', 'a', '')).count).toBe(1)
  expect(JSON.parse(inspectMatches('abc', 'z', '')).count).toBe(0)
})
it('rejects invalid patterns and caps displayed matches', () => {
  expect(() => inspectMatches('', '[', '')).toThrow()
  expect(() => inspectMatches('', '.', 'gg')).toThrow()
  const result = JSON.parse(inspectMatches('a'.repeat(1001), '.', 'g'))
  expect(result.truncated).toBe(true)
  expect(result.count).toBe(1000)
})

it('terminates an unresponsive worker and returns an actionable error', async () => {
  const terminate = vi.fn()
  class SilentWorker {
    postMessage() {}
    terminate = terminate
  }
  vi.useFakeTimers()
  vi.stubGlobal('Worker', SilentWorker)
  try {
    const rejected = expect(run('sample', { pattern: 'sample', flags: '' })).rejects.toThrow('two seconds')
    await vi.advanceTimersByTimeAsync(2000)
    await rejected
    expect(terminate).toHaveBeenCalledOnce()
  } finally {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  }
})
