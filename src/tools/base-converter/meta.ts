import { Binary } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: Binary,
  id: "base-converter",
  name: "Number Base Converter",
  category: "Number",
  description: "Convert signed integers between bases 2 through 36 without losing precision.",
  order: 600,
  keywords: ["진수","binary","hex","decimal","octal"],
  input: "FF",
  singleLine: true,
  fields: [
    {"key":"from","label":"Source base","type":"number","value":"16"},
    {"key":"to","label":"Target base","type":"number","value":"10"}
  ],
  action: "Convert",
  run: () => import('./logic').then(module => module.run)
})
