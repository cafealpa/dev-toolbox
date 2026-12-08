import type { ToolMeta } from '../shared/types'

const modules = import.meta.glob<ToolMeta>('../tools/*/meta.ts', { eager: true, import: 'default' })
export const tools = Object.values(modules).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
export const byId = new Map(tools.map(tool => [tool.id, tool]))
if (byId.size !== tools.length) throw new Error('Duplicate tool ID in registry')

export function searchTools(query: string) {
  const terms = query.toLowerCase().trim().split(/\s+/)
  return tools.filter(tool => {
    const searchable = [tool.name, tool.category, tool.description, ...tool.keywords].join(' ').toLowerCase()
    return terms.every(term => searchable.includes(term))
  })
}
