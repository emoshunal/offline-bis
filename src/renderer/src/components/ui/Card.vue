<template>
  <div :class="cn('rounded-xl border border-hair bg-card text-card-foreground shadow-sm transition-shadow duration-200', hover && 'hover:shadow-md', props.class)">
    <slot />
  </div>
</template>
<script setup>
import { cn } from '../../lib/utils'
const props = defineProps({ hover: Boolean, class: { type: null, default: '' } })
</script>
