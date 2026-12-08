<script lang="ts">
  import { ShieldCheck, HardDrive, CircleAlert } from '@lucide/svelte'
  let { status, active, count }: { status: string; active?: string; count: number } = $props()
  const version = __APP_VERSION__
</script>

<footer class="status-bar">
  <span class="local-status"><i></i>Local processing</span><span class="status-rule"></span>
  <span class="save-status" role="status">{#if /fail|unavailable|error|full/i.test(status)}<CircleAlert size={13}/>{:else}<HardDrive size={13}/>{/if}{status}</span>
  <span class="status-fill"></span>
  {#if active}<span class="status-tool">{active}</span><span class="status-rule status-tool"></span><span class="status-chars">{count} chars</span>{/if}
  <span class="version"><ShieldCheck size={12}/> v{version}</span>
</footer>
