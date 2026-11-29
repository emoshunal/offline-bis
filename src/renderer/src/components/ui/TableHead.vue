<template><th :class="cn('h-11 px-3 text-left align-middle text-[11px] font-bold uppercase tracking-wider text-muted-foreground', props.class)"><slot /></th></template>
<script setup>
import { cn } from '../../lib/utils'
const props = defineProps({ class: { type: null, default: '' } })
</script>
