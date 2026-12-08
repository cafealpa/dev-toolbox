import { CalendarDays } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: CalendarDays,
  id: "date-calculator",
  name: "Date Calculator",
  category: "Date & Time",
  description: "Add or subtract calendar days and measure the days between dates.",
  order: 501,
  keywords: ["날짜 계산","subtract","difference"],
  fields: [
    {"key":"operation","label":"Operation","type":"select","value":"Add days","choices":["Add days","Difference in days"]},
    {"key":"start","label":"Start date","type":"date","value":"2024-02-28"},
    {"key":"days","label":"Days to add (negative to subtract)","type":"number","value":"1","when":{"key":"operation","value":"Add days"}},
    {"key":"end","label":"End date","type":"date","value":"2024-03-01","when":{"key":"operation","value":"Difference in days"}}
  ],
  action: "Calculate",
  run: () => import('./logic').then(module => module.run)
})
