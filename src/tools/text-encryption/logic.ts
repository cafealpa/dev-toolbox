import { base64Url, fromBase64Url } from '../../shared/transforms/bytes'

// DT1 fixes the KDF, cipher, and parameter lengths for future compatibility.
const version = 'DT1'
const encoder = new TextEncoder()

async function derive(passphrase: string, salt: Uint8Array<ArrayBuffer>, usage: 'encrypt' | 'decrypt') {
  const material = await crypto.subtle.importKey('raw', encoder.encode(passphrase), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    material, { name: 'AES-GCM', length: 256 }, false, [usage],
  )
}

export async function run(input: string, options: Record<string, string>) {
  if (!options.passphrase) throw new Error('Enter a passphrase.')
  if (options.mode === 'Decrypt') {
    const parts = input.trim().split('.')
    if (parts.length !== 4 || parts[0] !== version) throw new Error('Enter a DT1 encryption envelope.')
    try {
      const [salt, iv, ciphertext] = parts.slice(1).map(fromBase64Url)
      if (salt.length !== 16 || iv.length !== 12 || ciphertext.length < 16) throw new Error()
      const key = await derive(options.passphrase, salt, 'decrypt')
      const bytes = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext)
      return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
    } catch {
      throw new Error('Decryption failed. Check the passphrase and the complete envelope.')
    }
  }
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await derive(options.passphrase, salt, 'encrypt')
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoder.encode(input))
  return [version, base64Url(salt), base64Url(iv), base64Url(new Uint8Array(ciphertext))].join('.')
}
