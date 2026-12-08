import type { Component } from 'svelte'
import type { LucideIcon } from '@lucide/svelte'
import type { UtilityDefinition } from './utility'

export interface ToolData {
  input: string
  options: Record<string, string>
}

export interface ToolProps {
  tool?: ToolMeta
  data: ToolData
  onchange: (next: ToolData) => void
  notify: (message: string) => void
  dark: boolean
}

export interface ToolMeta {
  utility?: UtilityDefinition
  id: string
  name: string
  shortName?: string
  category: string
  description: string
  icon: LucideIcon
  keywords: string[]
  order: number
  load: () => Promise<{ default: Component<ToolProps> }>
  persistence: 'local' | 'memory'
  initial: () => ToolData
}
