<script lang="ts">
  import MediaWorkspace from '../../shared/media/MediaWorkspace.svelte'
  import type { MediaTool } from '../../shared/media/types'
  import type { ToolProps } from '../../shared/types'
  import { run } from './logic'

  let props: ToolProps = $props()
  const tool: MediaTool = { action: 'Compute checksum', fileLabels: ['Source file'], fields: [
    { key: 'algorithm', label: 'Algorithm', type: 'select', choices: ['SHA-256','SHA-384','SHA-512'] }
  ], run }
</script>

<MediaWorkspace {...props} config={tool}/>
