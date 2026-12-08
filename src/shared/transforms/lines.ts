export function readLines(input: string) {
  const endings = /\r\n|[\n\r\u2028\u2029]/u
  const separator = input.match(endings)?.[0] ?? '\n'
  const lines = input.split(endings)
  const terminated = input.length > 0 && lines.at(-1) === ''
  if (terminated) lines.pop()
  return { lines, separator, terminated }
}
