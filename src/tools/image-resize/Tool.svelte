<script lang="ts">
  import MediaWorkspace from '../../shared/media/MediaWorkspace.svelte'
  import type { MediaTool } from '../../shared/media/types'
  import type { ToolProps } from '../../shared/types'
  import { rasterFiles, imageFormats } from '../../shared/media/image'
  import { run } from './logic'

  let props: ToolProps = $props()
  const tool: MediaTool = { action: 'Resize image', fileLabels: ['Source image'], accept: rasterFiles, fields: [
    { key: 'width', label: 'Maximum width (px)', type: 'number', min: 1, max: 16384 },
    { key: 'height', label: 'Maximum height (px)', type: 'number', min: 1, max: 16384 },
    { key: 'format', label: 'Output format', type: 'select', choices: imageFormats }
  ], run }
</script>

<MediaWorkspace {...props} config={tool}/>
