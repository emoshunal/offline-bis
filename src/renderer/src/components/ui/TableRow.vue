<template><tr :class="cn('border-b border-hair transition-colors hover:bg-subtle/60 data-[state=selected]:bg-subtle', props.class)"><slot /></tr></template>
<script setup>
import { cn } from '../../lib/utils'
const props = defineProps({ class: { type: null, default: '' } })
</script>
