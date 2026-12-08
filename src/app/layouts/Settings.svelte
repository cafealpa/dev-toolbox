<script lang="ts">
  import { Dialog } from 'bits-ui'
  import { Monitor, Sun, Moon, X, RotateCcw, SlidersHorizontal } from '@lucide/svelte'
  import { Button } from '$lib/components/ui/button'
  import { tools, byId } from '../../registry'
  import type { Workbench } from '../../stores/workbench.svelte'
  let { open = $bindable(false), bench, notify }: { open?: boolean; bench: Workbench; notify: (message: string) => void } = $props()
  let pending = $state<string | null>(null)
  let busy = $state(false)
  const themes = [{ name: 'System', value: 'system', icon: Monitor }, { name: 'Light', value: 'light', icon: Sun }, { name: 'Dark', value: 'dark', icon: Moon }] as const
  async function reset() {
    if (!pending || busy) return
    busy = true
    try {
      if (pending === '*') await bench.resetAll()
      else await bench.resetTool(pending)
      notify(pending === '*' ? 'Workspace reset' : 'Tool data reset')
    } catch { notify('Couldn’t clear all saved data. Check browser storage permissions.') }
    finally { busy = false; pending = null }
  }
</script>

<Dialog.Root bind:open onOpenChange={next => { if (!next) pending = null }}>
  <Dialog.Portal>
    <Dialog.Overlay class="modal-overlay"/>
    <Dialog.Content class="modal settings-modal">
      <div class="modal-heading"><SlidersHorizontal size={18}/><Dialog.Title>Settings</Dialog.Title><Dialog.Close class="icon-btn" aria-label="Close settings"><X size={17}/></Dialog.Close></div>
      <div class="settings-body">
        <h3>Appearance</h3><p>Choose a workbench theme.</p>
        <div class="theme-options">
          {#each themes as theme (theme.value)}
            <button aria-pressed={bench.theme === theme.value} onclick={() => bench.setTheme(theme.value)}><theme.icon size={16}/>{theme.name}</button>
          {/each}
        </div>
        <h3>Local auto-save</h3><p>Keep input and options on this device. Turning auto-save off deletes the saved draft.</p>
        <div class="autosave-list">
          {#each tools as tool (tool.id)}
            <div><tool.icon size={17}/><strong>{tool.name}</strong>
              <button class="switch" role="switch" aria-label={'Auto-save ' + tool.name} aria-checked={bench.isAutosave(tool.id)} disabled={tool.persistence === 'memory'} onclick={() => bench.setAutosave(tool.id, !bench.isAutosave(tool.id))}><span></span></button>
              <button class="icon-btn" title="Reset tool data" aria-label={'Reset ' + tool.name + ' data'} onclick={() => pending = tool.id}><RotateCcw size={14}/></button>
            </div>
          {/each}
        </div>
        <div class="reset-section"><div><h3>Workspace data</h3><p>Clear saved tools and restore default settings.</p></div><Button variant="outline" size="sm" onclick={() => pending = '*'}>Reset workspace</Button></div>
        {#if pending}
          <div class="reset-confirm"><p>{pending === '*' ? 'Delete all saved inputs and settings on this device?' : 'Restore the example and erase the saved draft for ' + byId.get(pending)?.name + '?'}</p>
            <div><Button variant="ghost" size="sm" disabled={busy} onclick={() => pending = null}>Cancel</Button><Button variant="destructive" size="sm" disabled={busy} onclick={reset}>Confirm reset</Button></div>
          </div>
        {/if}
      </div>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
