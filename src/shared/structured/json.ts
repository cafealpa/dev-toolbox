export function indentUnit(size: string | undefined) {
  return size === 'Tab' ? '\t' : size === '4' ? '    ' : '  '
}

/** Edit only whitespace. Parsing and stringifying would round large numbers and merge repeated keys. */
export function jsonWhitespace(input: string, indent: string): string {
  JSON.parse(input)
  const tokens = input.match(/"(?:\\.|[^"\\])*"|[{}\[\],:]|[^\s{}\[\],:"]+/gu)!
  if (!indent) return tokens.join('')

  const output: string[] = []
  let depth = 0
  const newline = () => output.push('\n', indent.repeat(depth))
  for (const [index, token] of tokens.entries()) {
    if (token === '}' || token === ']') {
      depth--
      if (tokens[index - 1] !== '{' && tokens[index - 1] !== '[') newline()
    }
    output.push(token)
    if (token === '{' || token === '[') {
      depth++
      if (tokens[index + 1] !== '}' && tokens[index + 1] !== ']') newline()
    } else if (token === ',') newline()
    else if (token === ':') output.push(' ')
  }
  return output.join('')
}

export function rowsOf(value: unknown): Record<string, unknown>[] {
  const rows = Array.isArray(value) ? value : [value]
  if (!rows.length || !rows.every(row => row !== null && typeof row === 'object' && !Array.isArray(row))) {
    throw new Error('Enter an object or a nonempty array of objects.')
  }
  return rows
}

export function columnsOf(rows: Record<string, unknown>[]) {
  return [...new Set(rows.flatMap(row => Object.keys(row)))]
}

/** JSON conversion tools that materialize numbers must not silently round integer identifiers. */
export function safeNumber(value: number) {
  if (!Number.isFinite(value) || (Number.isInteger(value) && !Number.isSafeInteger(value))) {
    throw new Error('This number exceeds the supported numeric range. Use a quoted string to retain its exact value.')
  }
  return value
}
