import { Temporal } from '@js-temporal/polyfill'

export function run(_input: string, options: Record<string, string>) {
  const local = Temporal.PlainDateTime.from(options.local, { overflow: 'reject' })
  const disambiguation = options.dst === 'Earlier' ? 'earlier' : options.dst === 'Later' ? 'later' : 'reject'
  const zoned = local.toZonedDateTime(options.from.trim(), { disambiguation })
  return zoned.withTimeZone(options.to.trim()).toString({ smallestUnit: 'second' })
}
