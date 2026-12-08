import { fromBase64Url } from '../../shared/transforms/bytes'

function jsonPart(segment: string): Record<string, unknown> {
  const text = new TextDecoder('utf-8', { fatal: true }).decode(fromBase64Url(segment))
  const value: unknown = JSON.parse(text)
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Expected a JSON object.')
  return value as Record<string, unknown>
}

export function run(input: string): string {
  const parts = input.trim().split('.')
  if (parts.length !== 3) throw new Error('Enter a compact JWT with three segments.')
  try {
    const header = jsonPart(parts[0])
    const payload = jsonPart(parts[1])
    fromBase64Url(parts[2])
    return JSON.stringify({ header, payload, signatureVerified: false }, null, 2)
  } catch {
    throw new Error('JWT segments must contain Base64URL data and UTF-8 JSON header and claims.')
  }
}
