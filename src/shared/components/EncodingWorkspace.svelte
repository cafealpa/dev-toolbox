<script lang="ts">
  import { ArrowDownUp, Braces, CircleAlert } from '@lucide/svelte'
  import type { ToolProps } from '../types'
  import ToolInput from './ToolInput.svelte'
  import CopyButton from './CopyButton.svelte'
  import PanelSplitter from './PanelSplitter.svelte'

  type Direction = 'encode' | 'decode'
  type Choice = { value: string; label: string }
  type Props = ToolProps & {
    choices: Choice[]
    transform: (input: string, direction: Direction, type: string) => string
    errorMessage: (direction: Direction) => string
  }
  let { data, onchange, dark, notify, choices, transform, errorMessage }: Props = $props()
  let direction: Direction = $derived(data.options.direction === 'decode' ? 'decode' : 'encode')
  let type = $derived(choices.find((item) => item.value === data.options.type)?.value ?? choices[0].value)
  let result = $derived.by(() => {
    try { return { value: transform(data.input, direction, type), error: '' } }
    catch { return { value: '', error: errorMessage(direction) } }
  })
  let sourceHeight = $derived(Math.min(440, Math.max(90, Number(data.options.sourceHeight) || 160)))

  function option(key: string, value: string) { onchange({ ...data, options: { ...data.options, [key]: value } }) }
  function swap() {
    onchange({ input: result.value, options: { ...data.options, direction: direction === 'encode' ? 'decode' : 'encode' } })
  }
</script>

<div class="encoding-workspace">
  <div class="toolbar">
    <div class="segmented" role="group" aria-label="Conversion direction">
      <button aria-pressed={direction === 'encode'} onclick={() => option('direction','encode')}>Encode</button>
      <button aria-pressed={direction === 'decode'} onclick={() => option('direction','decode')}>Decode</button>
    </div>
    <select aria-label="Encoding type" value={type} onchange={(event) => option('type', event.currentTarget.value)}>
      {#each choices as choice (choice.value)}<option value={choice.value}>{choice.label}</option>{/each}
    </select>
  </div>
  <div style:height={sourceHeight + 'px'}>
    <ToolInput {data} onchange={(input) => onchange({ ...data, input })} {notify} {dark} />
  </div>
  <PanelSplitter value={sourceHeight} onchange={(size) => option('sourceHeight', String(size))} />
  <section class="output">
    <div class="heading">
      <div class="title"><Braces size={15} strokeWidth={1.7} /><h2>Output</h2></div>
      <div class="actions">
        <button class="swap" aria-label="Swap input and output" title="Swap input and output" onclick={swap} disabled={!!result.error || !data.input}>
          <ArrowDownUp size={13} /> Swap
        </button>
        <span class="divider"></span>
        <CopyButton value={result.value} label="Copy output" text="Copy" {notify} />
      </div>
    </div>
    {#if result.error}<div class="error" role="alert"><CircleAlert size={15} />{result.error}</div>{/if}
    <pre aria-label="Conversion output" data-testid="encoding-result">{result.value}</pre>
  </section>
</div>

<style>
  .encoding-workspace { flex: 1; min-width: 0; min-height: 0; overflow: auto; padding: 0 var(--page-pad) 22px; scrollbar-width: thin; }
  .toolbar, .segmented, .heading, .actions, .title, .swap, .error { display: flex; align-items: center; }
  .toolbar { gap: 10px; flex-wrap: wrap; padding-bottom: 14px; }
  button, select { color: var(--text); font: inherit; font-size: 12px; cursor: pointer; }
  .segmented { padding: 2px; background: var(--surface); border: 1px solid var(--border); border-radius: 5px; }
  .segmented button { padding: 3px 12px; height: 25px; border: 1px solid transparent; border-radius: 3px; background: transparent; color: var(--muted); }
  .segmented button[aria-pressed=true] { background: var(--panel); color: var(--text); border-color: var(--border); font-weight: 600; }
  select { min-height: 31px; max-width: 100%; padding: 3px 8px; background: var(--panel); border: 1px solid var(--border); border-radius: 5px; }
  .output { overflow: hidden; min-height: 160px; border: 1px solid var(--border); border-radius: 6px; background: var(--panel); }
  .heading { height: 39px; padding: 0 10px 0 13px; border-bottom: 1px solid var(--border); justify-content: space-between; background: var(--surface); }
  .title { gap: 8px; color: var(--muted); }
  h2 { margin: 0; font: inherit; font-weight: 650; font-size: 12px; color: var(--text); }
  .actions { gap: 5px; }
  .swap { padding: 4px 6px; border: 0; border-radius: 3px; background: transparent; color: var(--muted); font-size: 11px; gap: 5px; }
  .swap:hover:enabled { background: var(--hover); color: var(--text); }
  .swap:disabled { opacity: .45; cursor: default; }
  .divider { width: 1px; height: 12px; background: var(--border); }
  pre { margin: 0; padding: 13px 15px; color: var(--text); white-space: pre-wrap; overflow-wrap: anywhere; font: 13px/1.7 var(--mono); }
  .error { align-items: flex-start; gap: 8px; margin: 13px; color: light-dark(#a53f3f, #f09a9a); font-size: 12px; }
  .error :global(svg) { flex-shrink: 0; }
</style>
