import MatchWorker from './match.worker.ts?worker'

export function run(input: string, options: Record<string, string>): Promise<string> {
  const worker = new MatchWorker()
  return new Promise<string>((resolve, reject) => {
    const timer = setTimeout(() => {
      worker.terminate()
      reject(new Error('Matching exceeded two seconds. Simplify the pattern or shorten the input.'))
    }, 2000)
    const finish = () => { clearTimeout(timer); worker.terminate() }
    worker.onmessage = ({ data }: MessageEvent<{ result: string; error?: string }>) => {
      finish()
      if (data.error) reject(new Error(data.error))
      else resolve(data.result)
    }
    worker.onerror = () => {
      finish()
      reject(new Error('The local matching worker could not run.'))
    }
    worker.postMessage({ input, pattern: options.pattern ?? '', flags: options.flags ?? '' })
  })
}
