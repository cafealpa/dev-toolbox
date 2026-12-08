import type { ToolMeta } from './types'
import type { LanguageName } from './editors/languages'
export type { LanguageName } from './editors/languages'

type Syntax = LanguageName | ((options: Record<string, string>) => LanguageName)

export interface Field {
  key: string
  label: string
  type?: 'text' | 'number' | 'select' | 'textarea' | 'password' | 'datetime-local' | 'date'
  value: string
  choices?: string[]
  when?: { key: string; value: string }
}
export type Transform = (input: string, options: Record<string, string>) => string | Promise<string>

export interface UtilityDefinition {
  input?: string
  singleLine?: boolean
  sourceLanguage?: Syntax
  resultLanguage?: Syntax
  fields?: Field[]
  action?: string
  run: () => Promise<Transform>
}

type Registration = Pick<ToolMeta, 'id' | 'name' | 'category' | 'description' | 'icon' | 'keywords' | 'order'>
  & Partial<Pick<ToolMeta, 'persistence'>> & UtilityDefinition

export function defineUtility({ input, singleLine, sourceLanguage, resultLanguage, fields = [], action = 'Run', run, persistence = 'local', ...metadata }: Registration): ToolMeta {
  return {
    ...metadata, persistence,
    utility: { input, singleLine, sourceLanguage, resultLanguage, fields, action, run },
    load: () => import('./components/UtilityForm.svelte'),
    initial: () => ({ input: input ?? '', options: Object.fromEntries(fields.map(field => [field.key, field.value])) })
  }
}
