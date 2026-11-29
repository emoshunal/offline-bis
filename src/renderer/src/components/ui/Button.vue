<template>
  <component
    :is="as"
    :class="cn(buttonVariants({ variant, size }), props.class)"
    :type="as === 'button' ? type : undefined"
    :disabled="disabled || loading"
  >
    <span v-if="loading" class="size-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"></span>
    <slot />
  </component>
</template>

<script setup>
import { cn } from '../../lib/utils'
import { buttonVariants } from './button-variants'

const props = defineProps({
  as: { type: String, default: 'button' },
  type: { type: String, default: 'button' },
  variant: { type: String, default: 'default' },
  size: { type: String, default: 'default' },
  disabled: Boolean,
  loading: Boolean,
  class: { type: null, default: '' }
})
</script>
