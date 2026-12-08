<script lang="ts">
  import { TextAlignStart } from '@lucide/svelte'
  import type { ToolProps } from '../../shared/types'
  import ToolInput from '../../shared/components/ToolInput.svelte'
  import CopyButton from '../../shared/components/CopyButton.svelte'
  import EditorPanel from '../../shared/components/EditorPanel.svelte'
  import PanelSplitter from '../../shared/components/PanelSplitter.svelte'
  import TextEditor from '../../shared/editors/TextEditor.svelte'
  import { convertCase, formats } from './logic'

  let { data, onchange, notify, dark }: ToolProps = $props()
  const formatId = $derived(formats.find(item => item.id === data.options.format)?.id ?? 'snake')
  const results = $derived(convertCase(data.input))
  const result = $derived(results[formatId])
  let panelHeight = $state(300)
  const preferredHeight = $derived(Number(data.options.editorHeight))

  function option(name: string, value: string) {
    onchange({ ...data, options: { ...data.options, [name]: value } })
  }

  function metrics(text: string) {
    let chars = 0
    let lines = 1
    for (const ch of text) {
      chars++
      if (ch === '\n') lines++
    }
    return lines + (lines === 1 ? ' line' : ' lines') + ' · ' + chars + ' chars'
  }
</script>

<div class="case-workspace" style:--editor-height={preferredHeight > 0 ? Math.min(860, Math.max(160, preferredHeight)) + 'px' : undefined}>
  <div class="format-bar">
    <span id="case-format-label">Output format</span>
    <div class="formats" role="group" aria-labelledby="case-format-label">
      {#each formats as item (item.id)}
        <button aria-pressed={formatId === item.id} onclick={() => option('format', item.id)}>{item.name}</button>
      {/each}
    </div>
    <select aria-labelledby="case-format-label" value={formatId} onchange={e => option('format', e.currentTarget.value)}>
      {#each formats as item (item.id)}<option value={item.id}>{item.name}</option>{/each}
    </select>
  </div>
  <div class="editors" id="case-editors">
    <div class="pane" bind:clientHeight={panelHeight}>
      <ToolInput {data} {dark} {notify} info={metrics(data.input)} onchange={input => onchange({ ...data, input })}/>
    </div>
    <div class="pane">
      <EditorPanel title="Result output" label="Result editor" icon={TextAlignStart} info={metrics(result)} mode="Read only">
        {#snippet actions()}
          <CopyButton value={result} label="Copy result" text="Copy result" {notify}/>
        {/snippet}
        <TextEditor value={result} {dark} readOnly label="Result output" hint=""/>
      </EditorPanel>
    </div>
  </div>
  <PanelSplitter value={panelHeight} min={160} max={860} label="Resize editors" controls="case-editors" onchange={size => option('editorHeight', String(size))} />
</div>

<style>
  .case-workspace { flex: 1; min-height: 0; overflow: auto; padding: 0 var(--page-pad) 16px; container-type: inline-size; --editor-font-size: 13px; --editor-line-height: 21px; }
  .format-bar, .formats { display: flex; align-items: center; }
  .format-bar { gap: 12px; margin-bottom: 12px; color: var(--muted); font-size: 12px; }
  .formats { flex-wrap: wrap; gap: 3px; }
  .formats button, select { border: 1px solid transparent; border-radius: var(--radius); padding: 5px 8px; font: 12px var(--mono); }
  .formats button:hover { background: var(--hover); }
  .formats button[aria-pressed="true"] { background: var(--accent-soft); color: var(--accent); border-color: color-mix(in srgb, var(--accent) 42%, var(--border)); }
  select { display: none; border: var(--rule); background: var(--panel); color: var(--text); }
  .editors { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; }
  .pane { min-width: 0; height: var(--editor-height, clamp(220px, 47vh, 520px)); }
  @container (max-width: 920px) {
    .formats { display: none; }
    select { display: inline-block; }
  }
  @container (max-width: 610px) {
    .editors { grid-template-columns: minmax(0, 1fr); gap: 8px; }
    .pane { height: var(--editor-height, 180px); }
  }
</style>
