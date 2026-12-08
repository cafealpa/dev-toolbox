<script lang="ts" module>
  import type { ToolData, ToolProps } from '../types'
  // Results stay in memory while the draft is open. Replacing a draft invalidates its result.
  const results = new WeakMap<ToolData, string>()
</script>
<script lang="ts">
  import { onDestroy, tick, untrack } from 'svelte'
  import { Play, Braces } from '@lucide/svelte'
  import ToolInput from './ToolInput.svelte'
  import CopyButton from './CopyButton.svelte'
  import PanelSplitter from './PanelSplitter.svelte'
  import TextEditor from '../editors/TextEditor.svelte'
  import { Button } from './ui/button'

  let { tool, data, onchange, dark, notify }: ToolProps = $props()
  const definition = $derived(tool!.utility!)
  const sourceLanguage = $derived(typeof definition.sourceLanguage === 'function' ? definition.sourceLanguage(data.options) : definition.sourceLanguage)
  const resultLanguage = $derived(typeof definition.resultLanguage === 'function' ? definition.resultLanguage(data.options) : definition.resultLanguage)
  let output = $state<string | undefined>(untrack(() => results.get(data)))
  let busy = $state(false)
  let error = $state('')
  let generation = 0
  let sourceHeight = $derived(Math.max(90, Math.min(440, Number(data.options.sourceHeight) || 150)))
  onDestroy(() => { generation++ })

  function edit(next: ToolData) {
    generation++
    busy = false
    error = ''
    output = undefined
    onchange(next)
  }
  async function execute() {
    const version = ++generation
    const draft = data
    busy = true
    error = ''
    output = undefined
    results.delete(draft)
    try {
      const transform = await definition.run()
      const value = await transform(draft.input, { ...draft.options })
      if (version !== generation) return
      results.set(data, value)
      output = value
    } catch (cause) {
      if (version === generation) error = cause instanceof Error ? cause.message : 'Unable to process this input.'
    } finally {
      if (version === generation) busy = false
    }
  }
</script>

<div class="utility-form">
  {#if definition.input !== undefined && !definition.singleLine}
    <div style:height={sourceHeight + 'px'}><ToolInput {data} onchange={input => edit({ ...data, input })} {dark} {notify} languageName={sourceLanguage}/></div>
    <PanelSplitter value={sourceHeight} onchange={size => {
      const next = { ...data, options: { ...data.options, sourceHeight: String(size) } }
      onchange(next)
      const version = generation
      void tick().then(() => { if (version === generation && output !== undefined) results.set(data, output) })
    }}/>
  {/if}
  <form onsubmit={event => { event.preventDefault(); void execute() }}>
    <div class="fields">
      {#if definition.singleLine}
        <label class="wide"><span>Source input</span><input value={data.input} oninput={e => edit({ ...data, input: e.currentTarget.value })} spellcheck="false" autocomplete="off"/></label>
      {/if}
      {#each (definition.fields ?? []).filter(f => !f.when || data.options[f.when.key] === f.when.value) as field (field.key)}
        <label class:wide={field.type === 'textarea'}><span>{field.label}</span>
          {#if field.type === 'select'}
            <select aria-label={field.label} value={data.options[field.key] ?? field.value} onchange={e => edit({ ...data, options: { ...data.options, [field.key]: e.currentTarget.value } })}>
              {#each field.choices ?? [] as choice}<option value={choice}>{choice}</option>{/each}
            </select>
          {:else if field.type === 'textarea'}
            <textarea rows="4" spellcheck="false" value={data.options[field.key] ?? field.value} oninput={e => edit({ ...data, options: { ...data.options, [field.key]: e.currentTarget.value } })}></textarea>
          {:else}
            <input type={field.type ?? 'text'} step="any" autocomplete="off" spellcheck="false" value={data.options[field.key] ?? field.value} oninput={e => edit({ ...data, options: { ...data.options, [field.key]: e.currentTarget.value } })}/>
          {/if}
        </label>
      {/each}
    </div>
    <Button type="submit" disabled={busy}><Play size={14}/>{busy ? 'Working…' : definition.action}</Button>
  </form>
  <section aria-label="Result"><header><Braces size={15}/><h2>Result</h2><CopyButton value={output ?? ''} label="Copy result" text="Copy" {notify}/></header>
    {#if error}<p role="alert">{error}</p>
    {:else if output !== undefined && resultLanguage}<div class="result-editor" data-testid="utility-result"><TextEditor value={output} {dark} readOnly label="Result code" hint="" languageName={resultLanguage}/></div>
    {:else if output !== undefined}<pre data-testid="utility-result">{output}</pre>
    {:else}<p class="empty">{busy ? 'Processing…' : 'Run the tool to see the result.'}</p>{/if}
  </section>
</div>
<style>
  .utility-form { flex: 1; min-height: 0; overflow: auto; padding: 0 var(--page-pad) 24px; }
  form { margin: 0 0 14px; }
  .fields { display: flex; flex-wrap: wrap; align-items: end; gap: 10px 16px; }
  label { display: grid; gap: 5px; color: var(--muted); font-size: 12px; min-width: min(160px,100%); max-width: 100%; margin-bottom: 12px; }
  .wide { width: 100%; }
  input, select, textarea { color: var(--text); background: var(--panel); border: var(--rule); border-radius: var(--radius); min-height: 30px; padding: 4px 8px; max-width: 100%; }
  textarea { resize: vertical; font-family: var(--mono); }
  section { background: var(--panel); border: var(--rule); border-radius: var(--radius); overflow: hidden; }
  header { display: flex; align-items: center; gap: 7px; height: 39px; padding: 0 12px; background: var(--surface); border-bottom: var(--rule); color: var(--muted); }
  h2 { font-size: 12px; font-weight: 650; margin-right: auto; color: var(--text); }
  pre, p { padding: 12px 15px; margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
  pre { font: 13px/1.6 var(--mono); }
  .result-editor { height: clamp(150px, 30vh, 360px); }
  .empty { color: var(--muted); font-size: 12px; }
  [role="alert"] { color: light-dark(#983838,#ffa7a7); }
</style>
