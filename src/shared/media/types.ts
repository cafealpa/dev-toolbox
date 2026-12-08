export interface MediaField {
  key: string
  label: string
  type: 'select' | 'number'
  choices?: readonly string[]
  min?: number
  max?: number
}

export interface MediaInput {
  files: File[]
  input: string
  options: Record<string, string>
  signal: AbortSignal
}

export interface MediaResult {
  text?: string
  image?: { blob: Blob; filename: string; width: number; height: number }
}

export interface MediaTool {
  action: string
  fileLabels: string[]
  accept?: string
  fields?: MediaField[]
  run: (input: MediaInput) => Promise<MediaResult>
}
