import { createTwoFilesPatch } from 'diff'

export function run(input: string, options: Record<string, string>): string {
  const revised = options.revised ?? ''
  if (input === revised) return 'No differences.'
  const patch = createTwoFilesPatch('Original', 'Revised', input, revised, '', '', { context: 3, timeout: 1200 })
  if (patch === undefined) throw new Error('Comparison timed out. Try a smaller selection.')
  return patch
}
