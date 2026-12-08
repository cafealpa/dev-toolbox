<script lang="ts">
  import { onMount } from 'svelte'
  import { CircleCheck, X } from '@lucide/svelte'
  import { tools, byId } from '../registry'
  import { Workbench } from '../stores/workbench.svelte'
  import ApplicationHeader from './layouts/ApplicationHeader.svelte'
  import ActivityBar, { type NavigationView } from './navigation/ActivityBar.svelte'
  import NavigationPanel from './navigation/NavigationPanel.svelte'
  import EditorTabs from './layouts/EditorTabs.svelte'
  import ToolWorkspace from './layouts/ToolWorkspace.svelte'
  import StatusBar from './layouts/StatusBar.svelte'
  import CommandPalette from './navigation/CommandPalette.svelte'
  import Settings from './layouts/Settings.svelte'

  const bench = new Workbench(tools)
  let view = $state<NavigationView>('all')
  let palette = $state(false)
  let settings = $state(false)
  let osDark = $state(false)
  let narrow = $state(false)
  let drawerDismissed = $state(false)
  let shortcut = $state('Ctrl')
  let toast = $state('')
  let timer: ReturnType<typeof setTimeout>
  const dark = $derived(bench.theme === 'system' ? osDark : bench.theme === 'dark')
  const collapsed = $derived(bench.sidebarCollapsed || (narrow && drawerDismissed))
  const active = $derived(bench.active ? byId.get(bench.active) : undefined)
  const charCount = $derived.by(() => {
    const input = active ? bench.data[active.id]?.input ?? '' : ''
    let count = 0
    for (const _ of input) count++
    return count
  })

  function notify(message: string) { toast = message; clearTimeout(timer); timer = setTimeout(() => toast = '', 3200) }
  function toggleSidebar(show: boolean) {
    drawerDismissed = false
    bench.setSidebarCollapsed(!show)
  }
  function changeView(next: NavigationView) {
    if (next === view && !collapsed) toggleSidebar(false)
    else { view = next; toggleSidebar(true) }
  }
  function openTool(id: string) { bench.open(id); drawerDismissed = narrow }
  function commandKey(event: KeyboardEvent) {
    if ((shortcut === '⌘' ? event.metaKey : event.ctrlKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      settings = false
      palette = !palette
    }
    if (event.key === 'Escape' && narrow && !palette && !settings) drawerDismissed = true
  }
  $effect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light' })
  $effect(() => { document.title = active ? active.name + ' · Dev Toolbox' : 'Dev Toolbox' })
  onMount(() => {
    const scheme = matchMedia('(prefers-color-scheme: dark)')
    const size = matchMedia('(max-width: 760px)')
    const updateScheme = () => osDark = scheme.matches
    const updateSize = () => { narrow = size.matches; drawerDismissed = false }
    updateScheme(); updateSize()
    shortcut = /Mac|iPhone|iPad|iPod/.test(navigator.platform) ? '⌘' : 'Ctrl'
    scheme.addEventListener('change', updateScheme)
    size.addEventListener('change', updateSize)
    void bench.init()
    return () => { scheme.removeEventListener('change', updateScheme); size.removeEventListener('change', updateSize); clearTimeout(timer); bench.dispose() }
  })
</script>

<svelte:window onkeydown={commandKey}/>
<div class="workbench">
  <ApplicationHeader {shortcut} onsearch={() => palette = true} onsettings={() => settings = true}/>
  <div class="workbench-center">
    <ActivityBar {view} {collapsed} onview={changeView} onsettings={() => settings = true}/>
    {#if !collapsed}
      {#if narrow}<button class="drawer-backdrop" aria-label="Dismiss tool explorer" onclick={() => drawerDismissed = true}></button>{/if}
      <NavigationPanel {view} active={bench.active} favorites={bench.favorites} recent={bench.recent} onopen={openTool} oncollapse={() => toggleSidebar(false)} width={bench.sidebarWidth} onwidth={width => bench.setSidebarWidth(width)}/>
    {/if}
    <main class="desk">
      <EditorTabs tabs={bench.tabs} active={bench.active} {collapsed} onopen={openTool} onclose={id => bench.close(id)} onexpand={() => toggleSidebar(true)} onsearch={() => palette = true}/>
      {#if bench.ready}
        {#key active ? active.id + ':' + (bench.resetEpoch[active.id] ?? 0) : null}
          <ToolWorkspace tool={active} data={active && bench.data[active.id]} {dark} favorite={!!active && bench.favorites.includes(active.id)} onfavorite={() => active && bench.toggleFavorite(active.id)} onchange={data => active && bench.update(active.id, data)} {notify} onsearch={() => palette = true}/>
        {/key}
      {:else}<div class="load-message" role="status">Opening workspace…</div>{/if}
    </main>
  </div>
  <StatusBar status={bench.saveStatus} active={active?.name} count={charCount}/>
</div>
<CommandPalette bind:open={palette} onselect={openTool}/>
<Settings bind:open={settings} {bench} {notify}/>
{#if toast}<div class="toast" role="status"><CircleCheck size={16}/>{toast}<button class="icon-btn" aria-label="Dismiss notification" onclick={() => toast = ''}><X size={14}/></button></div>{/if}
