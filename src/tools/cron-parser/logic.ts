import { CronExpressionParser } from 'cron-parser'

export function run(input: string, options: Record<string, string> = {}) {
  const expression = input.trim()
  if (!expression) throw new Error('Enter a cron expression.')
  if (!expression.startsWith('@') && ![5, 6].includes(expression.split(/\s+/).length)) {
    throw new Error('Use five cron fields, optionally preceded by seconds.')
  }
  const zone = options.zone?.trim() || 'UTC'
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit',
    minute: '2-digit', second: '2-digit', timeZoneName: 'shortOffset', hourCycle: 'h23',
  })
  const start = options.start?.trim()
  if (start && (!/(?:Z|[+-]\d{2}:\d{2})$/i.test(start) || !Number.isFinite(Date.parse(start)))) {
    throw new Error('Use an ISO timestamp ending in Z or an explicit offset.')
  }
  const schedule = CronExpressionParser.parse(expression, { tz: zone, currentDate: start || new Date() })
  return Array.from({ length: 5 }, () => {
    const date = schedule.next().toDate()
    return format.format(date) + '  ·  ' + date.toISOString()
  }).join('\n')
}
