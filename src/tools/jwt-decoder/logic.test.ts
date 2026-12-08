import { expect, it } from 'vitest'
import { run } from './logic'

it('decodes UTF-8 claims and reports an unverified signature', () => {
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url')
  const token = [encode({ alg:'HS256' }), encode({ sub:'한글🧰' }), 'AA'].join('.')
  expect(JSON.parse(run(token))).toEqual({ header:{alg:'HS256'}, payload:{sub:'한글🧰'}, signatureVerified:false })
})
it.each(['', 'e30.e30', 'e30.bnVsbA.', '%%%%.e30.', 'e30.e30.?'])('rejects invalid compact JWT %j', input => {
  expect(() => run(input)).toThrow()
})
