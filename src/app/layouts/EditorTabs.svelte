<script lang="ts">
  import { Plus, X, PanelLeftOpen } from '@lucide/svelte'
  import { byId } from '../../registry'
  let { tabs, active, collapsed, onopen, onclose, onexpand, onsearch }: {
    tabs: string[]; active: string | null; collapsed: boolean; onopen: (id: string) => void; onclose: (id: string) => void; onexpand: () => void; onsearch: () => void
  } = $props()
  function navigate(e: KeyboardEvent, index: number) {
    const order = { ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1 }
    if (Object.hasOwn(order, e.key)) {
      e.preventDefault()
      const id = tabs[order[e.key as keyof typeof order]]
      onopen(id)
      document.getElementById('tab-' + id)?.focus()
    }
  }
</script>

<div class="tab-strip">
  {#if collapsed}<button class="tab-add" title="Open sidebar" aria-label="Open sidebar" onclick={onexpand}><PanelLeftOpen size={16}/></button>{/if}
  <div class="tab-list" role="tablist" aria-label="Open tools">
    {#each tabs as id, i (id)}
      {@const tool = byId.get(id)!}
      <div class="editor-tab" class:selected={id === active}>
        <button class="tab-name" id={'tab-' + id} role="tab" aria-selected={id === active} tabindex={id === active ? 0 : -1} aria-controls="tool-workspace" onkeydown={e => navigate(e, i)} onclick={() => onopen(id)}><tool.icon size={15}/>{tool.name}</button>
        <button class="tab-close" aria-label={'Close ' + tool.name} title="Close tab" onclick={() => onclose(id)}><X size={13}/></button>
      </div>
    {/each}
  </div>
  <button class="tab-add" title="Open tool" aria-label="Open another tool" onclick={onsearch}><Plus size={16}/></button>
</div>
