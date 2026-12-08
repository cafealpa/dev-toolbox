<script lang="ts" module>
  export type NavigationView = 'all' | 'favorites' | 'recent'
</script>
<script lang="ts">
  import { PanelsTopLeft, Star, History, Settings } from '@lucide/svelte'
  let { view, collapsed, onview, onsettings }: { view: NavigationView; collapsed: boolean; onview: (view: NavigationView) => void; onsettings: () => void } = $props()
  const items = [
    { id: 'all', name: 'All tools', icon: PanelsTopLeft },
    { id: 'favorites', name: 'Favorites', icon: Star },
    { id: 'recent', name: 'Recent tools', icon: History }
  ] as const
</script>

<nav class="activity-bar" aria-label="Activity bar">
  {#each items as item (item.id)}
    <button aria-label={item.name} aria-pressed={!collapsed && view === item.id} data-tip={item.name} onclick={() => onview(item.id)}><item.icon size={20}/></button>
  {/each}
  <button class="rail-settings" data-tip="Settings" aria-label="Settings" onclick={onsettings}><Settings size={20}/></button>
</nav>
