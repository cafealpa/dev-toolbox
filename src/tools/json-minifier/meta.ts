import { Braces } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  id: 'json-minifier',
  sourceLanguage: 'json',
  resultLanguage: 'json',
  name: 'JSON Minifier',
  category: 'Data',
  description: "Remove insignificant whitespace from JSON.",
  icon: Braces,
  keywords: ["json","minifier"],
  order: 205,
  input: "{\n  \"name\": \"Dev Toolbox\",\n  \"local\": true\n}",
  fields: [],
  action: 'Minify JSON',
  run: () => import('./logic').then(module => module.run),
})
