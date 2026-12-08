<script lang="ts">
  import { onDestroy } from 'svelte'
  import { ClipboardPaste, Eraser, SquareTerminal } from '@lucide/svelte'
  import EditorPanel from './EditorPanel.svelte'
  import TextEditor from '../editors/TextEditor.svelte'
  import type { ToolData } from '../types'
  import type { LanguageName } from '../editors/languages'

  let { data, onchange, notify, dark, info, languageName }:
    { data: ToolData; onchange: (value: string) => void; notify: (message: string) => void; dark: boolean; info?: string; languageName?: LanguageName } = $props()
  let mounted = true
  let latestPaste = 0
  onDestroy(() => { mounted = false })

  async function paste() {
    const original = data
    const request = ++latestPaste
    try {
      const text = await navigator.clipboard.readText()
      if (!mounted || request !== latestPaste || data !== original) return
      onchange(text)
      notify('Pasted from clipboard')
    } catch {
      if (mounted && request === latestPaste && data === original) {
        notify('Clipboard access is unavailable. Paste directly into the editor.')
      }
    }
  }
</script>

<EditorPanel id="tool-source-editor" label="Source editor" title="Source input" icon={SquareTerminal} {info} mode="Editable">
  {#snippet actions()}
    <button onclick={paste} aria-label="Paste input" title="Paste input"><ClipboardPaste size={13} /> Paste</button>
    <span class="divider"></span>
    <button onclick={() => onchange('')} disabled={!data.input} aria-label="Clear input" title="Clear input"><Eraser size={13} /> Clear</button>
  {/snippet}
  <TextEditor value={data.input} sessionKey={data} {onchange} {dark} {languageName} />
</EditorPanel>

<style>
  button { display: inline-flex; align-items: center; padding: 3px 5px; border: 0; border-radius: 3px; background: transparent; gap: 5px; color: var(--muted); font: inherit; font-size: 11px; cursor: pointer; }
  button:hover:enabled { color: var(--text); background: var(--hover); }
  button:disabled { opacity: .45; cursor: default; }
  .divider { width: 1px; height: 12px; background: var(--border); }
</style>
