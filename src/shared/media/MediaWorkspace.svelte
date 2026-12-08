<script lang="ts" module>
  import type { ToolData } from '../types'
  import type { MediaResult, MediaTool } from './types'
  // File handles and generated images live only as long as their in-memory draft.
  const sessions = new WeakMap<ToolData, { files: (File | null)[]; result?: MediaResult }>()
</script>
<script lang="ts">
  import { onDestroy, untrack } from 'svelte'
  import { Download, FileInput } from '@lucide/svelte'
  import { Button } from '../components/ui/button'
  import CopyButton from '../components/CopyButton.svelte'
  import ToolInput from '../components/ToolInput.svelte'
  import type { ToolProps } from '../types'
  let { data, onchange, notify, dark, config: tool }: ToolProps & { config: MediaTool } = $props()
  const initial = untrack(() => sessions.get(data))
  let files = $state<(File | null)[]>(initial?.files ?? [])
  let result = $state<MediaResult | undefined>(initial?.result)
  let error = $state('')
  let busy = $state(false)
  let controller: AbortController | undefined
  let preview = $state('')
  const ready = $derived(tool.fileLabels.length ? tool.fileLabels.every((_, i) => files[i]) : !!data.input)
  $effect(() => {
    const url = result?.image ? URL.createObjectURL(result.image.blob) : ''
    preview = url
    return () => { if (url) URL.revokeObjectURL(url) }
  })
  $effect(() => { sessions.set(data, { files: [...files], result }) })
  onDestroy(() => controller?.abort())

  function invalidate() {
    controller?.abort()
    busy = false
    error = ''
    result = undefined
  }
  function choose(index: number, file: File | null) {
    invalidate()
    files[index] = file
  }
  function update(next: ToolData) {
    invalidate()
    onchange(next)
  }
  async function execute() {
    invalidate()
    const pending = new AbortController()
    controller = pending
    busy = true
    try {
      const next = await tool.run({ files: files.filter((entry): entry is File => !!entry), input: data.input, options: { ...data.options }, signal: pending.signal })
      if (!pending.signal.aborted) result = next
    } catch (cause) {
      if (!pending.signal.aborted) error = cause instanceof Error ? cause.message : 'Could not process this input.'
    } finally { if (!pending.signal.aborted) busy = false }
  }
</script>

<div class="media-workspace">
  {#if tool.fileLabels.length}
    <div class="file-list">
      {#each tool.fileLabels as label, index (label)}
        <label class="file-control"><span><FileInput size={15}/>{label}</span>
          <input type="file" aria-label={label} accept={tool.accept} onchange={e => { const input = e.currentTarget; if (input.files?.length) choose(index, input.files[0]); input.value = '' }}/>
          <strong>{files[index]?.name ?? 'Choose file…'}</strong>
        </label>
        {#if files[index]}<button class="remove" aria-label={'Remove ' + label} onclick={() => choose(index, null)}>Remove</button>{/if}
      {/each}
    </div>
  {:else}
    <div class="source"><ToolInput {data} onchange={input => update({ ...data, input })} {notify} {dark}/></div>
  {/if}
  <div class="controls">
    {#each tool.fields ?? [] as field (field.key)}
      <label>{field.label}
        {#if field.type === 'select'}
          <select value={data.options[field.key]} onchange={e => update({ ...data, options: { ...data.options, [field.key]: e.currentTarget.value } })}>
            {#each field.choices ?? [] as choice (choice)}<option value={choice}>{choice}</option>{/each}
          </select>
        {:else}
          <input type="number" min={field.min} max={field.max} step="1" value={data.options[field.key]} oninput={e => update({ ...data, options: { ...data.options, [field.key]: e.currentTarget.value } })}/>
        {/if}
      </label>
    {/each}
    <Button disabled={!ready || busy} onclick={execute}>{busy ? 'Processing…' : tool.action}</Button>
  </div>
  {#if error}<p class="error" role="alert">{error}</p>{/if}
  {#if result}
    <section class="result" aria-label="Result">
      <div class="heading"><h2>Result</h2>
        {#if result.image && preview}
          <a href={preview} download={result.image.filename}><Download size={14}/> Download {result.image.filename}</a>
        {:else if result.text}
          <CopyButton value={result.text} label="Copy result" text="Copy" {notify}/>
        {/if}
      </div>
      {#if result.text}<pre>{result.text}</pre>{/if}
      {#if result.image && preview}
        <div class="image-result"><p>{result.image.width} × {result.image.height} px · {result.image.blob.type} · {result.image.blob.size.toLocaleString()} bytes</p><img src={preview} alt="Generated output" /></div>
      {/if}
    </section>
  {/if}
</div>

<style>
  .media-workspace { flex:1; min-height:0; overflow:auto; padding:0 var(--page-pad) 24px; }
  .source { height:140px; }
  .file-list,.controls,.file-control,.file-control span,.heading,.heading a { display:flex; align-items:center; gap:8px; }
  .file-list,.controls { flex-wrap:wrap; }
  .file-control { position:relative; flex-wrap:wrap; padding:9px 12px; border:1px solid var(--border); border-radius:5px; background:var(--panel); cursor:pointer; }
  .file-control:focus-within { outline:2px solid var(--accent); }
  .file-control input { position:absolute; inset:0; width:100%; height:100%; opacity:0; cursor:pointer; }
  .file-control span,.remove,.image-result p { color:var(--muted); font-size:12px; }
  .file-control strong { font-size:12px; overflow-wrap:anywhere; }
  .controls { margin:14px 0; align-items:end; }
  .controls label { display:grid; gap:4px; color:var(--muted); font-size:12px; }
  .controls input,.controls select { border:1px solid var(--border); border-radius:4px; padding:5px 8px; background:var(--panel); color:var(--text); min-height:31px; max-width:185px; }
  .controls input { width:110px; }
  .error { color:light-dark(#a53f3f,#f09a9a); font-size:13px; }
  .result { background:var(--panel); border:1px solid var(--border); border-radius:5px; overflow:hidden; }
  .heading { min-height:38px; justify-content:space-between; padding:4px 12px; background:var(--surface); border-bottom:1px solid var(--border); }
  .heading h2 { font-size:13px; font-weight:600; }
  .heading a { color:var(--accent); font-size:12px; overflow-wrap:anywhere; }
  pre { padding:12px; font:13px/1.6 var(--mono); white-space:pre-wrap; overflow-wrap:anywhere; }
  .image-result { padding:12px; }
  .image-result img { display:block; max-width:100%; max-height:52vh; object-fit:contain; margin-top:8px; }
</style>
