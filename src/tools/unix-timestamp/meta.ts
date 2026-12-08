import { Clock } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: Clock,
  id: "unix-timestamp",
  name: "Unix Timestamp Converter",
  category: "Date & Time",
  description: "Convert Unix seconds or milliseconds to UTC, or ISO dates with an offset to Unix time.",
  order: 500,
  keywords: ["epoch","유닉스","타임스탬프"],
  input: "1704067200",
  singleLine: true,
  fields: [
    {"key":"direction","label":"Direction","type":"select","value":"Unix to ISO date","choices":["Unix to ISO date","ISO date to Unix"]},
    {"key":"unit","label":"Timestamp unit","type":"select","value":"Seconds","choices":["Seconds","Milliseconds"]}
  ],
  action: "Convert",
  run: () => import('./logic').then(module => module.run)
})
