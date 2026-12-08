import { indentUnit, jsonWhitespace } from '../../shared/structured/json'

export function run(input: string, options: Record<string, string> = {}) {
  return jsonWhitespace(input, indentUnit(options.indent))
}
