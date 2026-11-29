<template>
  <div class="w-full overflow-x-auto">
    <table :class="cn('w-full caption-bottom text-sm', props.class)"><slot /></table>
  </div>
</template>
<script setup>
import { cn } from '../../lib/utils'
const props = defineProps({ class: { type: null, default: '' } })
</script>
