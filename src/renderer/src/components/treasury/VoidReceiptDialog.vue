<template>
  <dialog ref="dlg" class="modal">
    <div class="modal-box max-w-md">
      <h3 class="text-lg font-black text-error">Void receipt</h3>
      <p v-if="row" class="text-sm text-muted-foreground mt-1">
        OR <span class="font-mono font-bold">{{ row.or_number }}</span> · {{ row.payer }} · {{ peso(row.amount) }}
      </p>
      <p class="text-xs text-muted-foreground mt-2">
        The receipt stays on record but no longer counts toward collections. This cannot be undone.
      </p>
      <div v-if="error" role="alert" class="alert alert-error alert-soft text-sm mt-3">{{ error }}</div>
      <textarea v-model="reason" class="textarea w-full mt-3" rows="3" placeholder="Reason (e.g. wrong amount, cancelled payment)"></textarea>
      <div class="modal-action">
        <button class="btn btn-ghost" @click="close">Cancel</button>
        <button class="btn btn-error" :disabled="busy || !reason.trim()" @click="confirm">
          <span v-if="busy" class="loading loading-spinner loading-xs"></span>
          Void receipt
        </button>
      </div>
    </div>
  </dialog>
</template>

<script setup>
import { ref } from 'vue'
import { treasuryApi, peso } from '../../composables/useTreasury'

const emit = defineEmits(['voided'])
const dlg = ref(null)
const row = ref(null)
const reason = ref('')
const error = ref('')
const busy = ref(false)

function open(r) {
  row.value = r
  reason.value = ''
  error.value = ''
  dlg.value?.showModal()
}
function close() {
  dlg.value?.close()
}
async function confirm() {
  busy.value = true
  error.value = ''
  try {
    await treasuryApi.voidCollection(row.value.collection_id, reason.value.trim())
    close()
    emit('voided', row.value)
  } catch (err) {
    error.value = err.message
  } finally {
    busy.value = false
  }
}

defineExpose({ open })
</script>
