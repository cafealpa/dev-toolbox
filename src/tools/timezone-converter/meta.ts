import { Globe } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: Globe,
  id: "timezone-converter",
  name: "Timezone Converter",
  category: "Date & Time",
  description: "Convert local date and time between IANA time zones with daylight-saving rules.",
  order: 502,
  keywords: ["시간대","타임존","DST"],
  fields: [
    {"key":"local","label":"Local date and time","type":"datetime-local","value":"2026-01-01T09:00"},
    {"key":"from","label":"Source time zone","type":"text","value":"Asia/Seoul"},
    {"key":"to","label":"Target time zone","type":"text","value":"America/New_York"},
    {"key":"dst","label":"Ambiguous or skipped time","type":"select","value":"Reject","choices":["Reject","Earlier","Later"]}
  ],
  action: "Convert",
  run: () => import('./logic').then(module => module.run)
})
