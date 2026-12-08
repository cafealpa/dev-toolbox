<script lang="ts">
  import { tick } from 'svelte'
  import { Dialog } from 'bits-ui'
  import { Search, ArrowDown, ArrowUp, CornerDownLeft } from '@lucide/svelte'
  import { searchTools } from '../../registry'
  let { open = $bindable(false), onselect }: { open?: boolean; onselect: (id: string) => void } = $props()
  let query = $state('')
  let index = $state(0)
  let input: HTMLInputElement
  let previousFocus: HTMLElement | null = null
  const matches = $derived(searchTools(query))
  function select(id: string) { open = false; onselect(id) }
  function keys(event: KeyboardEvent) {
    if (!matches.length) return
    if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); select(matches[index].id) }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      index = (index + matches.length + (event.key === 'ArrowDown' ? 1 : -1)) % matches.length
      document.getElementById('command-' + matches[index].id)?.scrollIntoView({ block: 'nearest' })
    }
  }
</script>

<Dialog.Root bind:open>
  <Dialog.Portal>
    <Dialog.Overlay class="modal-overlay"/>
    <Dialog.Content class="modal palette"
      onOpenAutoFocus={e => {
        e.preventDefault()
        previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
        query = ''; index = 0
        void tick().then(() => input?.focus())
      }}
      onCloseAutoFocus={e => {
        e.preventDefault()
        const target = previousFocus?.isConnected && previousFocus !== document.body
          ? previousFocus
          : document.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]') ?? document.querySelector<HTMLElement>('.global-search')
        target?.focus()
      }}>
      <Dialog.Title class="sr-only">Search tools</Dialog.Title>
      <div class="palette-input"><Search size={20}/><input bind:this={input} bind:value={query} oninput={() => index = 0} onkeydown={keys} role="combobox" aria-label="Search tools" aria-autocomplete="list" aria-expanded="true" aria-controls="matching-tools" aria-activedescendant={matches[index] ? 'command-' + matches[index].id : undefined} placeholder="Search tools, categories, or keywords..." autocomplete="off"/><Dialog.Close class="keycap" aria-label="Close search">Esc</Dialog.Close></div>
      <div class="palette-list" id="matching-tools" role="listbox" aria-label="Matching tools">
        {#each matches as tool, i (tool.id)}
          <button role="option" aria-selected={i === index} tabindex="-1" class:highlight={i === index} id={'command-' + tool.id} onpointermove={() => index = i} onclick={() => select(tool.id)}>
            <span class="command-icon"><tool.icon size={18}/></span><span><strong>{tool.name}</strong><small>{tool.description}</small></span><span class="command-cat">{tool.category}</span>
          </button>
        {:else}<p class="modal-empty">No matching tools.</p>{/each}
      </div>
      <div class="palette-foot"><ArrowUp size={11}/><ArrowDown size={11}/> Navigate <CornerDownLeft size={12}/> Open tool</div>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
