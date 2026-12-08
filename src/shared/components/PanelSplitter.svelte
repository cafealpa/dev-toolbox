<script lang="ts">
  let { value, onchange, min = 90, max = 440, label = 'Resize source panel', controls = 'tool-source-editor' }:
    { value: number; onchange: (size: number) => void; min?: number; max?: number; label?: string; controls?: string } = $props()
  let start: { y: number; value: number; pointer: number } | undefined
  function set(next: number) { onchange(Math.round(Math.max(min, Math.min(max, next)))) }
  function begin(event: PointerEvent) {
    if (event.button !== 0) return
    start = { y: event.clientY, value, pointer: event.pointerId }
    const handle = event.currentTarget as HTMLElement
    handle.setPointerCapture(event.pointerId)
  }
  function move(event: PointerEvent) {
    if (start?.pointer === event.pointerId) set(start.value + event.clientY - start.y)
  }
  function keys(event: KeyboardEvent) {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
    event.preventDefault()
    set(value + (event.key === 'ArrowUp' ? -12 : 12))
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions (A movable ARIA window separator takes focus and arrow-key input.) -->
<div class="splitter" role="separator" tabindex="0" aria-orientation="horizontal" aria-valuenow={value} aria-valuetext={value + ' pixels'} aria-controls={controls}
  aria-valuemin={min} aria-valuemax={max} aria-label={label} title={label + ' (↑ / ↓)'} onpointerdown={begin}
  onpointermove={move} onlostpointercapture={() => { start = undefined }} onkeydown={keys}>
  <span></span>
</div>

<style>
  .splitter { background: transparent; width: 100%; height: 16px; padding: 0; flex-shrink: 0; border: 0; display: grid; place-items: center; cursor: row-resize; touch-action: none; }
  .splitter span { width: 28px; height: 2px; border-radius: 2px; background: var(--border); }
  .splitter:hover span, .splitter:focus-visible span { background: var(--accent); }
</style>
