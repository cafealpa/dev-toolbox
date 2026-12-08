<script lang="ts">
  import MediaWorkspace from '../../shared/media/MediaWorkspace.svelte'
  import type { MediaTool } from '../../shared/media/types'
  import type { ToolProps } from '../../shared/types'
  import { rasterFiles, imageFormats } from '../../shared/media/image'
  import { run } from './logic'

  let props: ToolProps = $props()
  const tool: MediaTool = { action: 'Convert image', fileLabels: ['Source image'], accept: rasterFiles, fields: [
    { key: 'format', label: 'Output format', type: 'select', choices: imageFormats }
  ], run }
</script>

<MediaWorkspace {...props} config={tool}/>
