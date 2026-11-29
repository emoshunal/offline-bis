<template>
  <span :class="cn(badgeVariants({ variant }), props.class)"><slot /></span>
</template>
<script setup>
import { cn } from '../../lib/utils'
import { badgeVariants } from './badge-variants'
const props = defineProps({ variant: { type: String, default: 'default' }, class: { type: null, default: '' } })
</script>
