import { decode, encode } from 'he'

export function run(input: string, options: Record<string, string>): string {
  return options.mode === 'Decode' ? decode(input) : encode(input, { useNamedReferences: true })
}
