<template>
  <h3 :class="cn('text-lg font-bold leading-none tracking-tight', props.class)"><slot /></h3>
</template>
<script setup>
import { cn } from '../../lib/utils'
const props = defineProps({ class: { type: null, default: '' } })
</script>
