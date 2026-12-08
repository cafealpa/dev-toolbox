<script lang="ts">
  import MediaWorkspace from '../../shared/media/MediaWorkspace.svelte'
  import type { MediaTool } from '../../shared/media/types'
  import type { ToolProps } from '../../shared/types'
  import { run } from './logic'

  let props: ToolProps = $props()
  const tool: MediaTool = { action: 'Compare files', fileLabels: ['First file', 'Second file'], run }
</script>

<MediaWorkspace {...props} config={tool}/>
