import { FileCode } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  id: 'json-to-java',
  sourceLanguage: 'json',
  resultLanguage: 'java',
  name: 'JSON to Java DTO',
  category: 'Development',
  description: "Infer a Java DTO from a JSON object or sample array. Renamed keys use Jackson annotations.",
  icon: FileCode,
  keywords: ["json","to","java"],
  order: 240,
  input: "{\"id\":1,\"name\":\"Ada\",\"roles\":[\"developer\"]}",
  fields: [
    { key: 'name', label: 'Root class name', type: 'text', value: 'UserDto' },
  ],
  action: 'Generate DTO',
  run: () => import('./logic').then(module => module.run),
})
