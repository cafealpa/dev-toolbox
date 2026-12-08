import { Temporal } from '@js-temporal/polyfill'

export function run(input: string, options: Record<string, string>) {
  const value = input.trim()
  let instant: Temporal.Instant
  if (options.direction === 'ISO date to Unix') {
    instant = Temporal.Instant.from(value)
    const ms = instant.epochMilliseconds
    return String(options.unit === 'Seconds' ? Math.floor(ms / 1000) : ms)
  }
  if (!/^[+-]?\d+$/.test(value)) throw new Error('Enter an integer Unix timestamp.')
  instant = Temporal.Instant.fromEpochNanoseconds(BigInt(value) * (options.unit === 'Seconds' ? 1000000000n : 1000000n))
  return instant.toString({ smallestUnit: 'millisecond' })
}
