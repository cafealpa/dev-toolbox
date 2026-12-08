const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
const words = new Intl.Segmenter(undefined, { granularity: 'word' })

export function run(input: string): string {
  let characters = 0
  let wordCount = 0
  let codePoints = 0
  for (const _ of graphemes.segment(input)) characters++
  for (const part of words.segment(input)) if (part.isWordLike) wordCount++
  for (const _ of input) codePoints++
  return JSON.stringify({
    characters,
    codePoints,
    utf16CodeUnits: input.length,
    words: wordCount,
    lines: input ? input.split(/\r\n|[\n\r\u2028\u2029]/u).length : 0,
    utf8Bytes: new TextEncoder().encode(input).length,
  }, null, 2)
}
