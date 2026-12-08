function encodeUnits(input: string) {
  return input.split('').map(char => '\\u' + char.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')).join('')
}

export function run(input: string, options: Record<string, string>): string {
  const utf16 = options.notation === 'UTF-16 escapes'
  if (options.mode !== 'Decode') {
    if (utf16) return encodeUnits(input)
    return Array.from(input, char => 'U+' + char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')).join(' ')
  }
  if (utf16) {
    if (!/^(?:\s*\\u[\da-fA-F]{4})*\s*$/.test(input)) throw new Error('Use UTF-16 escapes such as \\u0041.')
    return [...input.matchAll(/\\u([\da-fA-F]{4})/g)].map(match => String.fromCharCode(parseInt(match[1], 16))).join('')
  }
  if (!input.trim()) return ''
  return input.trim().split(/\s+/u).map(token => {
    if (!/^U\+[\da-f]{1,6}$/i.test(token)) throw new Error('Use space-separated code points such as U+0041.')
    const value = parseInt(token.slice(2), 16)
    if (value > 0x10ffff) throw new Error('Code point exceeds U+10FFFF.')
    return String.fromCodePoint(value)
  }).join('')
}
