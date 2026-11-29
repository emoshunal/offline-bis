<template>
  <DialogRoot :open="open" @update:open="$emit('update:open', $event)">
    <slot />
  </DialogRoot>
</template>
<script setup>
import { DialogRoot } from 'reka-ui'
defineProps({ open: Boolean })
defineEmits(['update:open'])
</script>
