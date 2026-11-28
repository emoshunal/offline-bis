<template>
  <dialog ref="dialogRef" class="modal">
    <div class="modal-box max-w-sm">
      <h3 class="text-lg font-semibold mb-4">Select PDF Format</h3>

      <div class="flex flex-col space-y-2 mb-4">
        <label class="flex items-center space-x-2">
          <input
            type="radio"
            value="a4"
            v-model="selectedFormat"
            class="radio radio-accent"
          />
          <span>A4 (210 x 297 mm)</span>
        </label>

        <label class="flex items-center space-x-2">
          <input
            type="radio"
            value="short"
            v-model="selectedFormat"
            class="radio radio-accent"
          />
          <span>Letter / Short (8.5 x 11 in)</span>
        </label>

        <label class="flex items-center space-x-2">
          <input
            type="radio"
            value="long"
            v-model="selectedFormat"
            class="radio radio-accent"
          />
          <span>Long Bond (8.5 x 13 in)</span>
        </label>
      </div>

      <div class="flex justify-end space-x-2">
        <button class="btn btn-outline rounded-xl" @click="closeDialog">Cancel</button>
        <button class="btn btn-accent rounded-xl" @click="confirmSelection">Export</button>
      </div>
    </div>
  </dialog>
</template>

<script setup>
import { ref } from 'vue'
import { defineEmits, defineExpose } from 'vue'

const dialogRef = ref(null)
const selectedFormat = ref('a4')


const emit = defineEmits(['confirm'])


const open = () => dialogRef.value?.showModal()
const closeDialog = () => dialogRef.value?.close()

const confirmSelection = () => {
  emit('confirm', selectedFormat.value)
  closeDialog()
}

defineExpose({ open, close: closeDialog })
</script>
