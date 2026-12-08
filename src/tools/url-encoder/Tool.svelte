<script lang="ts">
  import type { ToolProps } from '../../shared/types'
  import EncodingWorkspace from '../../shared/components/EncodingWorkspace.svelte'
  import { transformUrl } from './logic'
  let props: ToolProps = $props()
  const choices = [
    { value: 'component', label: 'URI component' },
    { value: 'uri', label: 'Full URI' },
  ]
</script>

<EncodingWorkspace {...props} {choices}
  transform={(input, direction, type) => transformUrl(input, direction, type === 'uri' ? 'uri' : 'component')}
  errorMessage={(direction) => direction === 'decode'
    ? 'Invalid URL encoding. Check the percent escapes and UTF-8 sequence.'
    : 'Invalid Unicode input. Check for an incomplete character.'} />
