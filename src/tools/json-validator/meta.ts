import { Braces } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  id: 'json-validator',
  sourceLanguage: 'json',
  name: 'JSON Validator',
  category: 'Data',
  description: "Check strict JSON syntax and locate invalid input.",
  icon: Braces,
  keywords: ["json","validator"],
  order: 210,
  input: "{\"active\":true,\"tags\":[\"local\"]}",
  fields: [],
  action: 'Validate JSON',
  run: () => import('./logic').then(module => module.run),
})
