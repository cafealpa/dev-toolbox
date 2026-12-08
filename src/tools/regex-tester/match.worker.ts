import { inspectMatches } from './match'

self.onmessage = (event: MessageEvent<{ input: string; pattern: string; flags: string }>) => {
  try {
    const { input, pattern, flags } = event.data
    self.postMessage({ result: inspectMatches(input, pattern, flags) })
  } catch {
    self.postMessage({ error: 'Invalid regular expression or flags.' })
  }
}
