<template>
  <div class="relative">
    <select
      :value="modelValue"
      :class="cn(
        'flex h-11 w-full appearance-none rounded-lg border border-input bg-card pl-3.5 pr-9 py-2 text-sm text-foreground shadow-sm transition-all outline-none',
        'focus-visible:border-primary-solid/60 focus-visible:ring-2 focus-visible:ring-ring/15 disabled:opacity-60 disabled:cursor-not-allowed',
        modelValue === '' || modelValue == null ? 'text-muted-foreground' : '',
        props.class
      )"
      @change="$emit('update:modelValue', $event.target.value)"
    >
      <slot />
    </select>
    <ChevronDown class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
  </div>
</template>
<script setup>
import { ChevronDown } from 'lucide-vue-next'
import { cn } from '../../lib/utils'
const props = defineProps({ modelValue: { type: [String, Number, null], default: '' }, class: { type: null, default: '' } })
defineEmits(['update:modelValue'])
</script>
