import { FileCode } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  id: 'json-to-typescript',
  sourceLanguage: 'json',
  resultLanguage: 'typescript',
  name: 'JSON to TypeScript Interface',
  category: 'Development',
  description: "Infer a TypeScript interface from a JSON object or sample array.",
  icon: FileCode,
  keywords: ["json","to","typescript"],
  order: 245,
  input: "{\"id\":1,\"name\":\"Ada\",\"roles\":[\"developer\"]}",
  fields: [
    { key: 'name', label: 'Root interface name', type: 'text', value: 'User' },
  ],
  action: 'Generate interface',
  run: () => import('./logic').then(module => module.run),
})
