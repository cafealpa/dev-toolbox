export type UrlScope = 'component' | 'uri'
export type UrlDirection = 'encode' | 'decode'

export function transformUrl(input: string, direction: UrlDirection, scope: UrlScope): string {
  if (direction === 'encode') return scope === 'uri' ? encodeURI(input) : encodeURIComponent(input)
  return scope === 'uri' ? decodeURI(input) : decodeURIComponent(input)
}
