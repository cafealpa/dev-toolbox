<script lang="ts">
  import MediaWorkspace from '../../shared/media/MediaWorkspace.svelte'
  import type { MediaTool } from '../../shared/media/types'
  import type { ToolProps } from '../../shared/types'
  import { rasterFiles } from '../../shared/media/image'
  import { run } from './logic'

  let props: ToolProps = $props()
  const tool: MediaTool = { action: 'Compress image', fileLabels: ['Source image'], accept: rasterFiles, fields: [
    { key: 'quality', label: 'Quality (%)', type: 'number', min: 1, max: 100 },
    { key: 'format', label: 'Output format', type: 'select', choices: ['WebP', 'JPEG'] }
  ], run }
</script>

<MediaWorkspace {...props} config={tool}/>
