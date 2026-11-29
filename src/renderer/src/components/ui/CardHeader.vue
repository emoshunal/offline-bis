<template>
  <div :class="cn('flex flex-col gap-1 p-6', props.class)"><slot /></div>
</template>
<script setup>
import { cn } from '../../lib/utils'
const props = defineProps({ class: { type: null, default: '' } })
</script>
