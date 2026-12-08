import { describe, expect, it } from 'vitest'
import { convertCase, formats } from './logic'

describe('convertCase', () => {
  it('converts each line independently and preserves blank lines and original line endings', () => {
    const first = convertCase('parseHTTPResponse')
    const second = convertCase('사용자 이름2')
    const results = convertCase('\r\nparseHTTPResponse\r\n\n사용자 이름2\r')
    for (const { id } of formats) {
      expect(results[id]).toBe('\r\n' + first[id] + '\r\n\n' + second[id] + '\r')
    }
  })

  it('renders all nine naming formats', () => {
    expect(convertCase('getUserProfileData')).toEqual({
      camel: 'getUserProfileData', snake: 'get_user_profile_data', pascal: 'GetUserProfileData',
      kebab: 'get-user-profile-data', constant: 'GET_USER_PROFILE_DATA', dot: 'get.user.profile.data',
      title: 'Get User Profile Data', lower: 'getuserprofiledata', upper: 'GETUSERPROFILEDATA',
    })
  })

  it.each([
    ['', ''], ['URL', 'url'], ['parseHTTPResponse', 'parse_http_response'],
    ['XMLHttpRequest', 'xml_http_request'], ['HTTP2Server42', 'http_2_server_42'],
    ['__이용자...이름  🚀 값', '이용자_이름_값'], ['👋!!', ''],
    ['Cafe\u0301Résumé', 'café_résumé'], ['भारत नमस्ते', 'भारत_नमस्ते'],
  ])('tokenizes %j', (input, snake) => {
    expect(convertCase(input).snake).toBe(snake)
  })

  it('preserves punctuation and spacing in literal upper/lower transformations', () => {
    expect(convertCase(' Go-Now 🚀\n').lower).toBe(' go-now 🚀\n')
    expect(convertCase(' Go-Now 🚀\n').upper).toBe(' GO-NOW 🚀\n')
  })

  it('is stable when the same conversion is repeated', () => {
    const first = convertCase('getHTTP2Token 🚀')
    for (const { id } of formats) expect(convertCase(first[id])[id]).toBe(first[id])
  })
})
