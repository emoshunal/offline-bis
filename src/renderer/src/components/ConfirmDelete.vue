<template>
  <dialog ref="dialogRef" class="modal">
    <div class="modal-box space-y-4 max-w-sm">
      <!-- Close Button -->
      <button class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" @click="close">
        ✕
      </button>
      <div class="flex flex-col items-center justify-center gap-4">
        <!-- Header -->
        <div class="p-2 rounded-full bg-red-100 text-red-500">
          <svg class="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
            <path
              fill-rule="evenodd"
              d="M2 12C2 6.477 6.477 2 12 2s10 
            4.477 10 10-4.477 10-10 10S2 17.523 
            2 12Zm9.408-5.5a1 1 0 1 0 0 
            2h.01a1 1 0 1 0 0-2h-.01ZM10 
            10a1 1 0 1 0 0 2h1v3h-1a1 1 
            0 1 0 0 2h4a1 1 0 1 0 0-2h-1v-4a1 
            1 0 0 0-1-1h-2Z"
              clip-rule="evenodd"
            />
          </svg>
        </div>
        <div class="flex items-center gap-3">
          <h3 class="text-xl font-semibold text-gray-800 dark:text-gray-100">
            {{ title }}
          </h3>
        </div>

        <!-- Content -->
        <p class="text-gray-600 dark:text-gray-300 leading-relaxed text-center">
          {{ message }}
        </p>
      </div>
      <!-- Actions -->
      <div class="modal-action flex justify-between">
        <button class="btn btn-ghost" @click="cancel">{{ cancelText }}</button>
        <button class="btn btn-error" :disabled="loading" @click="handleConfirm">
          <span v-if="!loading" class="text-white">{{ confirmText }}</span>
          <span v-else class="loading loading-spinner text-white"></span>
        </button>
      </div>
    </div>
  </dialog>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  title: { type: String, default: 'Confirm Delete' },
  message: { type: String, default: 'Are you sure you want to delete this item?' },
  confirmText: { type: String, default: 'Delete' },
  cancelText: { type: String, default: 'No, keep it.' }
})

const emit = defineEmits(['confirm', 'cancel'])

const dialogRef = ref(null)
const loading = ref(false)

function open() {
  dialogRef.value?.showModal()
}


function close() {
  if (!loading.value) dialogRef.value?.close();
}

async function handleConfirm() {
  loading.value = true
  try {

      await emit('confirm', {
      done: () => {
        loading.value = false
        close()
      }
    })
  } catch (err) {
    loading.value = false
    console.error(err)

}
}
function cancel() {
   if (loading.value) return;
  emit('cancel')
  close()
}


defineExpose({ open })
</script>
