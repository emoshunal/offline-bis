<template>
  <input
    :value="modelValue"
    :type="type"
    :class="cn(
      'flex h-11 w-full rounded-lg border border-input bg-card px-3.5 py-2 text-sm text-foreground shadow-sm transition-all duration-200 outline-none',
      'placeholder:text-muted-foreground/70',
      'focus-visible:border-primary-solid/60 focus-visible:ring-2 focus-visible:ring-ring/15',
      'disabled:cursor-not-allowed disabled:opacity-60',
      props.class
    )"
    @input="$emit('update:modelValue', $event.target.value)"
  />
</template>
<script setup>
import { cn } from '../../lib/utils'
const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  type: { type: String, default: 'text' },
  class: { type: null, default: '' }
})
defineEmits(['update:modelValue'])
</script>
