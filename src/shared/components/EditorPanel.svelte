<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { LucideIcon } from '@lucide/svelte'
  let { id, label, title, icon: Icon, actions, children, info, mode }: {
    id?: string; label: string; title: string; icon: LucideIcon; actions: Snippet; children: Snippet; info?: string; mode?: string
  } = $props()
</script>

<section {id} aria-label={label}>
  <header>
    <h2><Icon size={15} strokeWidth={1.7}/>{title}</h2>
    <div class="actions">{@render actions()}</div>
  </header>
  <div class="editor-body">{@render children()}</div>
  {#if info}<div class="metrics"><span>{info}</span><span>{mode}</span></div>{/if}
</section>

<style>
  section { display: flex; flex-direction: column; height: 100%; min-width: 0; min-height: 0; overflow: hidden; border: var(--rule); border-radius: var(--radius); background: var(--panel); }
  section:focus-within { border-color: color-mix(in srgb, var(--accent) 65%, var(--border)); }
  header, .metrics { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-inline: 12px; background: var(--surface); }
  header { flex: 0 0 39px; border-bottom: var(--rule); }
  h2, .actions { display: flex; align-items: center; }
  h2 { gap: 7px; font-size: 12px; font-weight: 650; white-space: nowrap; }
  h2 :global(svg) { color: var(--muted); }
  .actions { gap: 5px; }
  .editor-body { min-height: 0; flex: 1; }
  .metrics { flex: 0 0 25px; border-top: var(--rule); color: var(--muted); font: 10px var(--mono); }
</style>
