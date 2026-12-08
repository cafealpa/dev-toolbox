<script lang="ts">
  import type { ToolProps } from '../../shared/types'
  import EncodingWorkspace from '../../shared/components/EncodingWorkspace.svelte'
  import { transformBase64 } from './logic'
  let props: ToolProps = $props()
  const choices = [{ value: 'standard', label: 'Standard Base64' }, { value: 'url', label: 'Base64URL' }]
</script>

<EncodingWorkspace {...props} {choices}
  transform={(input, direction, type) => transformBase64(input, direction, type === 'url' ? 'url' : 'standard')}
  errorMessage={() => 'Invalid Base64 text. Check the alphabet, padding, and UTF-8 content.'} />
