<script lang="ts">
  import { ChevronRight, PanelsTopLeft, Star, Search, PanelTop } from '@lucide/svelte'
  import { Button } from '$lib/components/ui/button'
  import type { ToolMeta, ToolData } from '../../shared/types'
  let { tool, data, dark, favorite, onfavorite, onchange, notify, onsearch }: {
    tool?: ToolMeta; data?: ToolData; dark: boolean; favorite: boolean; onfavorite: () => void; onchange: (data: ToolData) => void; notify: (message: string) => void; onsearch: () => void
  } = $props()
  let attempt = $state(0)
  let loaded = $derived.by(() => { void attempt; return tool?.load() })
</script>

{#if tool && data}
  <div class="workspace" id="tool-workspace" role="tabpanel" aria-labelledby={'tab-' + tool.id}>
    <div class="workspace-heading">
      <nav class="breadcrumb" aria-label="Breadcrumb"><PanelsTopLeft size={13}/><span>Workspace</span><ChevronRight size={11}/><span>{tool.category}</span><ChevronRight size={11}/><span>{tool.name}</span></nav>
      <div class="tool-head-row">
        <span class="tool-emblem"><tool.icon size={27} strokeWidth={1.65}/></span>
        <div class="tool-titles"><h1>{tool.name}</h1><p>{tool.description}</p></div>
        <Button class="fav-action" variant="outline" size="sm" aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'} title={favorite ? 'Remove from favorites' : 'Add to favorites'} aria-pressed={favorite} onclick={onfavorite}><Star size={14} fill={favorite ? 'currentColor' : 'none'}/><span>{favorite ? 'Favorited' : 'Favorite'}</span></Button>
      </div>
    </div>
    <div class="tool-body">
      {#await loaded}
        <div class="load-message" role="status">Loading tool…</div>
      {:then module}
        {#if module}{@const Tool = module.default}<Tool {tool} {data} {dark} {onchange} {notify}/>{/if}
      {:catch}
        <div class="load-message" role="alert">Couldn’t load this tool. <Button variant="outline" size="sm" onclick={() => attempt++}>Retry</Button></div>
      {/await}
    </div>
  </div>
{:else}
  <div class="empty-workspace"><PanelTop size={36} strokeWidth={1.25}/><h1>No open tools</h1><Button variant="outline" onclick={onsearch}><Search size={15}/>Find a tool</Button></div>
{/if}
