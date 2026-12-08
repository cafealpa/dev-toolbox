import { CalendarClock } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  id: 'cron-parser',
  name: 'Cron Expression Parser',
  category: 'Development',
  description: "Preview the next five scheduled times in the selected time zone and UTC.",
  icon: CalendarClock,
  keywords: ["cron","parser"],
  order: 235,
  input: "0 9 * * 1-5",
  fields: [
    { key: 'zone', label: 'Time zone', type: 'text', value: 'UTC' },
    { key: 'start', label: 'Start time (optional ISO timestamp with offset)', type: 'text', value: '' },
  ],
  action: 'Find next runs',
  run: () => import('./logic').then(module => module.run),
})
