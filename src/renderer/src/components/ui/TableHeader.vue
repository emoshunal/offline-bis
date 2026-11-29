<template><thead :class="cn('[&_tr]:border-b [&_tr]:border-hair', props.class)"><slot /></thead></template>
<script setup>
import { cn } from '../../lib/utils'
const props = defineProps({ class: { type: null, default: '' } })
</script>
