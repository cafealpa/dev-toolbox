<script lang="ts">
  import { Search, Settings2, Terminal } from '@lucide/svelte'
  let { shortcut, onsearch, onsettings }: { shortcut: string; onsearch: () => void; onsettings: () => void } = $props()
</script>

<header class="app-header">
  <div class="brand"><span class="brand-mark"><Terminal size={19} strokeWidth={2.7} /></span><span>Dev <strong>Toolbox</strong></span></div>
  <button class="global-search" aria-label="Search tools" onclick={onsearch}>
    <Search size={16}/><span>Search tools...</span><kbd>{shortcut} K</kbd>
  </button>
  <button class="header-settings" onclick={onsettings} aria-label="Open settings" title="Settings"><Settings2 size={16}/><span>Settings</span></button>
</header>
