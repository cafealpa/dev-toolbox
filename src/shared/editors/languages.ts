import type { Extension } from '@codemirror/state'

export type LanguageName = 'json' | 'xml' | 'sql' | 'yaml' | 'java' | 'typescript' | 'text'
const languages: Record<LanguageName, () => Promise<Extension>> = {
  json: async () => (await import('@codemirror/lang-json')).json(),
  xml: async () => (await import('@codemirror/lang-xml')).xml(),
  sql: async () => (await import('@codemirror/lang-sql')).sql(),
  yaml: async () => (await import('@codemirror/lang-yaml')).yaml(),
  java: async () => (await import('@codemirror/lang-java')).java(),
  typescript: async () => (await import('@codemirror/lang-javascript')).javascript({ typescript: true }),
  text: async () => []
}
export function loadLanguage(name: LanguageName) { return languages[name]() }
