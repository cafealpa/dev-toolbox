import { describe, expect, it } from 'vitest'
import { transformUrl } from './logic'

describe('transformUrl', () => {
  it.each(['','A b+c%1', '서울 👩🏽‍💻 / 🚀','https://example.test/?a=한글&b=2'])('round trips %j', (input) => {
    for (const scope of ['uri', 'component'] as const) {
      expect(transformUrl(transformUrl(input, 'encode', scope), 'decode', scope)).toBe(input)
    }
  })
  it('keeps reserved delimiters in whole-URI mode', () => {
    expect(transformUrl('a/b?x=y&z', 'encode', 'uri')).toBe('a/b?x=y&z')
    expect(transformUrl('a/b?x=y&z', 'encode', 'component')).toBe('a%2Fb%3Fx%3Dy%26z')
    expect(transformUrl('%2F', 'decode', 'uri')).toBe('%2F')
    expect(transformUrl('%2F', 'decode', 'component')).toBe('/')
  })
  it.each(['%', '%GG', '%C3%28', '%F0%9F'])('rejects malformed escapes %j', (input) => {
    expect(() => transformUrl(input, 'decode', 'component')).toThrow(URIError)
  })
  it('rejects incomplete surrogate pairs on encode', () => {
    expect(() => transformUrl('\ud800', 'encode', 'uri')).toThrow(URIError)
  })
})
