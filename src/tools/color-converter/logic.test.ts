import { expect, it } from 'vitest'
import { run } from './logic'

it('converts HEX, RGB and HSL with optional alpha', () => {
  expect(run('hsl(0 100% 50%)').split('\n')[0]).toBe('#ff0000')
  expect(run('rgba(0, 255, 0, 0.5)').split('\n')[0]).toBe('#00ff0080')
  expect(run('#00F')).toContain('rgb(0, 0, 255)')
  expect(() => run('invalid')).toThrow()
})
