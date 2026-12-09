<script lang="ts">
  import { ShieldCheck, HardDrive, CircleAlert } from '@lucide/svelte'
  import { onMount } from 'svelte'
  let { status, active, count }: { status: string; active?: string; count: number } = $props()
  const version = __APP_VERSION__
  let offlineReady = $state(false)
  onMount(() => {
    if (location.protocol === 'file:') {
      offlineReady = true
      return
    }
    const workers = navigator.serviceWorker
    if (!workers) return
    const workerURL = new URL('./sw.js', document.baseURI).href
    const update = () => { offlineReady = workers.controller?.scriptURL === workerURL }
    update()
    workers.addEventListener('controllerchange', update)
    return () => workers.removeEventListener('controllerchange', update)
  })
</script>

<footer class="status-bar">
  <span class="local-status" title="Tools process your data on this device"><i></i>{offlineReady ? 'Offline ready' : 'Local processing'}</span><span class="status-rule"></span>
  <span class="save-status" role="status">{#if /fail|unavailable|error|full/i.test(status)}<CircleAlert size={13}/>{:else}<HardDrive size={13}/>{/if}{status}</span>
  <span class="status-fill"></span>
  {#if active}<span class="status-tool">{active}</span><span class="status-rule status-tool"></span><span class="status-chars">{count} chars</span>{/if}
  <span class="version"><ShieldCheck size={12}/> v{version}</span>
</footer>
