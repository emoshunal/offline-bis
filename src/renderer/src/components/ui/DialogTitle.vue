<template><DialogTitle :class="cn('text-lg font-bold leading-none tracking-tight', props.class)"><slot /></DialogTitle></template>
<script setup>
import { DialogTitle } from 'reka-ui'
import { cn } from '../../lib/utils'
const props = defineProps({ class: { type: null, default: '' } })
</script>
