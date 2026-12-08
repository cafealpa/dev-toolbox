<script lang="ts" module>
  import { tv, type VariantProps } from 'tailwind-variants'
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import { cn, type WithElementRef } from '$lib/utils'
  export const buttonVariants = tv({
    base: 'ui-button inline-flex items-center justify-center gap-2 font-medium',
    variants: {
      variant: { default: 'ui-primary', outline: 'ui-outline', ghost: 'ui-ghost', destructive: 'ui-destructive' },
      size: { default: 'ui-normal', icon: 'ui-icon', sm: 'ui-small' }
    },
    defaultVariants: { variant: 'default', size: 'default' }
  })
  type Props = WithElementRef<HTMLButtonAttributes, HTMLButtonElement> & VariantProps<typeof buttonVariants>
</script>

<script lang="ts">
  let { class: className, variant, size, ref = $bindable(null), type = 'button', children, ...rest }: Props = $props()
</script>

<button bind:this={ref} data-slot="button" class={cn(buttonVariants({ variant, size }), className)} {type} {...rest}>
  {@render children?.()}
</button>
