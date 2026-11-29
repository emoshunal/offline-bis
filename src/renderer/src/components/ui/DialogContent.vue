<template>
  <DialogPortal>
    <DialogOverlay class="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in data-[state=closed]:fade-out" />
    <DialogContent
      :class="cn(
        'fixed left-1/2 top-1/2 z-50 grid w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl border border-hair bg-card p-6 shadow-2xl',
        'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in data-[state=closed]:fade-out data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95 data-[state=open]:slide-in-from-top-2 duration-200',
        props.class
      )"
      @open-auto-focus="$emit('openAutoFocus', $event)"
    >
      <slot />
      <DialogClose v-if="!hideClose" class="absolute right-4 top-4 rounded-md p-1 text-muted-foreground opacity-70 transition-all hover:opacity-100 hover:bg-subtle focus-visible:ring-2 focus-visible:ring-ring/40 outline-none">
        <X class="size-4" />
      </DialogClose>
    </DialogContent>
  </DialogPortal>
</template>
<script setup>
import { DialogPortal, DialogOverlay, DialogContent, DialogClose } from 'reka-ui'
import { X } from 'lucide-vue-next'
import { cn } from '../../lib/utils'
const props = defineProps({ class: { type: null, default: '' }, hideClose: Boolean })
defineEmits(['openAutoFocus'])
</script>
