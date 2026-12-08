export function inspectMatches(input: string, pattern: string, flags: string) {
  let regex: RegExp
  try {
    regex = new RegExp(pattern, flags)
  } catch {
    throw new Error('Invalid regular expression or flags.')
  }
  const matches = regex.global ? input.matchAll(regex) : [regex.exec(input)]
  const entries = []
  let truncated = false
  for (const match of matches) {
    if (!match) break
    if (entries.length === 1000) { truncated = true; break }
    entries.push({
      offset: match.index, match: match[0], captures: match.slice(1),
      ...(match.groups ? { groups: match.groups } : {}),
    })
  }
  return JSON.stringify({ count: entries.length, truncated, matches: entries }, null, 2)
}
