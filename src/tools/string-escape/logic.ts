export function run(input: string, options: Record<string, string>): string {
  if (options.mode !== 'Unescape') return JSON.stringify(input).slice(1, -1)
  try {
    return JSON.parse('"' + input + '"') as string
  } catch {
    throw new Error('Enter valid JSON string contents without surrounding quotes.')
  }
}
