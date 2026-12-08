<script lang="ts">
  import MediaWorkspace from '../../shared/media/MediaWorkspace.svelte'
  import type { MediaTool } from '../../shared/media/types'
  import type { ToolProps } from '../../shared/types'
  import { run } from './logic'

  let props: ToolProps = $props()
  const tool: MediaTool = { action: 'Read metadata', fileLabels: ['Source image'], accept: '.jpg,.jpeg,.tif,.tiff,.png', run }
</script>

<MediaWorkspace {...props} config={tool}/>
