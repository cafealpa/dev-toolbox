<script lang="ts">
  import MediaWorkspace from '../../shared/media/MediaWorkspace.svelte'
  import type { MediaTool } from '../../shared/media/types'
  import type { ToolProps } from '../../shared/types'
  import { run } from './logic'

  let props: ToolProps = $props()
  const tool: MediaTool = { action: 'Generate QR code', fileLabels: [], fields: [
    { key: 'scale', label: 'Pixels per module', type: 'number', min: 2, max: 16 },
    { key: 'correction', label: 'Error correction', type: 'select', choices: ['L','M','Q','H'] }
  ], run }
</script>

<MediaWorkspace {...props} config={tool}/>
