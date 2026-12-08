import { expect, it } from 'vitest'
import { run } from './logic'

it('round-trips Unicode, nested arrays, booleans and quoted numeric strings', () => {
  const obj = { 지역: '서울', levels: [1, '01', true] }
  const yaml = run(JSON.stringify(obj), { mode: 'JSON to YAML' })
  expect(JSON.parse(run(yaml, {}))).toEqual(obj)
})
it('rejects unsupported JSON representations and cyclic aliases', () => {
  for (const input of ['', 'a: 1\na: 2', 'a: 9007199254740993', 'a: .nan', 'items: &items [*items]', '? [x, y]\n: value']) {
    expect(() => run(input, {})).toThrow()
  }
})
