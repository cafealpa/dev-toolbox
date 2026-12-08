<script lang="ts">
  import { onDestroy } from 'svelte'
  import { Check, Copy } from '@lucide/svelte'
  let { value, label, text, notify }:
    { value: string; label: string; text?: string; notify: (message: string) => void } = $props()
  let copied = $state(false)
  let timer: ReturnType<typeof setTimeout>
  onDestroy(() => clearTimeout(timer))

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      copied = true
      clearTimeout(timer)
      timer = setTimeout(() => { copied = false }, 1500)
      notify('Copied to clipboard')
    } catch {
      notify('Clipboard access is unavailable. Select and copy the result manually.')
    }
  }
</script>

<button class:with-text={text} class:copied type="button" disabled={!value} onclick={copy} aria-label={label} title={label}>
  {#if copied}<Check size={14} />{:else}<Copy size={14} strokeWidth={1.65} />{/if}
  {#if text}<span>{copied ? 'Copied' : text}</span>{/if}
</button>

<style>
  button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-width: 26px; height: 27px; padding: 4px; border: 0; border-radius: 4px; background: transparent; color: var(--muted); font: inherit; font-size: 11px; cursor: pointer; }
  .with-text { padding-inline: 7px; }
  button:hover:enabled { color: var(--text); background: var(--hover); }
  button.copied { color: var(--green); }
  button:disabled { opacity: .4; cursor: default; }
</style>
