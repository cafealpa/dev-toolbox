<script lang="ts">
  import { ChevronDown, ChevronRight, PanelLeftClose, Filter, Folder, Star, Database, History, X } from '@lucide/svelte'
  import { searchTools, tools, byId } from '../../registry'
  import type { ToolMeta } from '../../shared/types'
  import type { NavigationView } from './ActivityBar.svelte'
  import { SvelteMap } from 'svelte/reactivity'
  let { active, favorites, recent, view, onopen, oncollapse, width, onwidth }: {
    active: string | null; favorites: string[]; recent: string[]; view: NavigationView; onopen: (id: string) => void; oncollapse: () => void; width: number; onwidth: (width: number) => void
  } = $props()
  let filter = $state('')
  const groupExpansion = new SvelteMap<string, boolean>()
  const filtering = $derived(filter.trim().length > 0)
  const activeCategory = $derived(active ? byId.get(active)?.category : undefined)
  const title = $derived(view === 'all' ? 'Tool explorer' : view === 'favorites' ? 'Favorites' : 'Recent tools')
  const categories = [...new Set(tools.map(tool => tool.category))]
  const groups = $derived.by(() => {
    const matches = searchTools(filter)
    const fromIds = (ids: string[]) => ids.map(id => byId.get(id)).filter((t): t is ToolMeta => !!t && matches.includes(t))
    if (view === 'recent') return [{ name: 'Recently opened', items: fromIds(recent) }]
    const favoritesGroup = { name: 'Favorites', items: fromIds(favorites) }
    if (view === 'favorites') return [favoritesGroup]
    return [favoritesGroup, ...categories.map(name => ({ name, items: matches.filter(t => t.category === name) }))].filter(g => g.items.length)
  })
  let dragging = false
  function move(e: PointerEvent) {
    if (dragging) onwidth(e.clientX - (e.currentTarget as HTMLElement).parentElement!.getBoundingClientRect().left)
  }
</script>

<aside id="tool-explorer" class="explorer" style:--sidebar-width={width + 'px'} aria-label={title}>
  <div class="explorer-title"><h2>{title}</h2><button class="icon-btn" title="Collapse sidebar" aria-label="Collapse sidebar" onclick={oncollapse}><PanelLeftClose size={16}/></button></div>
  <div class="explorer-filter"><Filter size={14}/><input aria-label="Filter tools" placeholder="Filter tools..." bind:value={filter}/>{#if filter}<button class="icon-btn" aria-label="Clear filter" onclick={() => filter = ''}><X size={13}/></button>{/if}</div>
  <div class="explorer-scroll">
    <div class="tree-label">{view === 'all' ? 'TOOL LIBRARY' : title.toUpperCase()}</div>
    {#each groups as group (group.name)}
      {#if group.items.length}
        {@const expanded = filtering || (groupExpansion.get(group.name) ?? (view !== 'all' || group.name === 'Favorites' || group.name === activeCategory))}
        <button class="tree-group" aria-label={group.name} aria-expanded={expanded} disabled={filtering} onclick={() => groupExpansion.set(group.name, !expanded)}>
          {#if expanded}<ChevronDown size={13}/>{:else}<ChevronRight size={13}/>{/if}
          {#if group.name === 'Favorites'}<Star size={15}/>{:else if view === 'recent'}<History size={15}/>{:else}<Folder size={15}/>{/if}
          <span>{group.name}</span><span class="group-count">{group.items.length}</span>
        </button>
        {#if expanded}
          <div class="tree-items" role="group" aria-label={group.name}>
            {#each group.items as tool (tool.id)}
              <button class:current={active === tool.id} class="tree-item" aria-current={active === tool.id ? 'page' : undefined} aria-label={tool.name} title={tool.name} onclick={() => onopen(tool.id)}><tool.icon size={16}/><span>{tool.name}</span></button>
            {/each}
          </div>
        {/if}
      {/if}
    {/each}
    {#if !groups.some(g => g.items.length)}<p class="tree-empty">{filter ? 'No matching tools.' : view === 'favorites' ? 'Star a tool to find it here.' : 'Opened tools appear here.'}</p>{/if}
  </div>
  <div class="sidebar-foot"><span class="storage-icon"><Database size={17}/></span><div><strong>Local workspace</strong><small>Stored on this device</small></div></div>
  <!-- A focusable ARIA window splitter supports keyboard resizing. -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
  <div class="sidebar-split" role="separator" aria-controls="tool-explorer" aria-orientation="vertical" aria-label="Resize sidebar" aria-valuemin={180} aria-valuemax={460} aria-valuenow={width} tabindex="0"
    onpointerdown={e => { dragging = true; e.currentTarget.setPointerCapture(e.pointerId) }}
    onpointermove={move} onlostpointercapture={() => dragging = false}
    onkeydown={e => { if (['ArrowLeft','ArrowRight'].includes(e.key)) { e.preventDefault(); onwidth(width + (e.key === 'ArrowLeft' ? -12 : 12)) } }}></div>
</aside>
