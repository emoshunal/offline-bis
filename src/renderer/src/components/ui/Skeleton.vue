<template><div :class="cn('skeleton-shimmer rounded-md', props.class)"></div></template>
<script setup>
import { cn } from '../../lib/utils'
const props = defineProps({ class: { type: null, default: '' } })
</script>
