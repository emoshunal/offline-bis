<template>
  <dialog ref="updateModalRef" class="modal">
    <form method="dialog" @submit.prevent="handleUpdateUnit">
      <div class="modal-box w-96">
        <h3 class="font-bold text-lg mb-2">Edit Unit</h3>
        <div class="flex flex-col gap-2">
          <Alert v-if="message" :message="message" :type="messageType" />
          <div class="form-control">
            <label class="label"><span class="label-text">Unit Name</span></label>
            <input type="text" v-model="unit_name" placeholder="Enter unit name" class="input input-bordered w-full" required />
          </div>
        </div>
        <div class="modal-action">
          <button class="btn btn-primary">Save</button>
          <button class="btn" type="button" @click="close()">Close</button>
        </div>
      </div>
    </form>
  </dialog>
</template>

<script setup>
import { ref } from 'vue'
import Alert from '../../../../components/Shared/Alert.vue'
import { useUnit } from '../../../../composables/useUnit'

const { updateUnit } = useUnit()
const emit = defineEmits(['saved'])

const updateModalRef = ref(null)
const message = ref('')
const messageType = ref('')
const unitId = ref(null)
const unit_name = ref('')

const open = (unit) => {
  message.value = ''
  unitId.value = unit?.barangay_unit_id ?? null
  unit_name.value = unit?.unit_name ?? ''
  updateModalRef.value?.showModal()
}

const close = () => updateModalRef.value?.close()

const handleUpdateUnit = async () => {
  if (!unitId.value || !unit_name.value.trim()) return
  try {
    await updateUnit({ unit_id: unitId.value, unit_name: unit_name.value.trim() })
    message.value = 'Unit updated successfully'
    messageType.value = 'success'
    emit('saved')
    setTimeout(close, 1200)
  } catch (err) {
    message.value = err.message || 'An error occurred'
    messageType.value = 'error'
  }
}

defineExpose({ open, close })
</script>
