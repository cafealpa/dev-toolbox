import { Temporal } from '@js-temporal/polyfill'
import { integer } from '../../shared/utils/integer'

export function run(_input: string, options: Record<string, string>) {
  const start = Temporal.PlainDate.from(options.start, { overflow: 'reject' })
  if (options.operation === 'Difference in days') {
    const end = Temporal.PlainDate.from(options.end, { overflow: 'reject' })
    return String(start.until(end, { largestUnit: 'days' }).days) + ' days'
  }
  return start.add({ days: integer(options.days, 'Days', -1000000, 1000000) }).toString()
}
