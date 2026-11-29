<template>
  <dialog ref="arbitrationRef" class="modal">
    <div class="modal-box max-w-md">
      <h3 class="text-xl font-semibold text-foreground">Arbitration Details</h3>

      <p class="text-sm text-muted-foreground mt-1">
        Please fillout the field of the arbitration award below.
      </p>
 
      <hr class="border-hair my-4" />

      <form method="dialog" @submit.prevent>
        <fieldset class="fieldset">
          <textarea class="textarea h-24 w-full" v-model="awards" placeholder="Write down the decisions of the lupon"></textarea>
          <div class="label">You may use bullets for at least one awards.</div>
        </fieldset>

        <div class="modal-action mt-6">
          <button class="btn btn-accent" @click="saveAgreementData">Issue Arbitration</button>
          <button class="btn" @click="close">Cancel</button>
        </div>
      </form>
    </div>
  </dialog>
</template>

<script setup>
import { ref } from 'vue'
import { useBlotter } from '../../../../../composables/useBlotter'
import { useRouter } from 'vue-router'

const { saveAgreement } = useBlotter()
const selectedRow = ref(null)
const arbitrationRef = ref(null)
const awards = ref('')
const router = useRouter()
const type = ref('')

const saveAgreementData = async () => {
    type.value = 'Arbitration Award'
  try {
    const response = await saveAgreement(selectedRow.value.blotter_id, awards.value, type.value)
    console.log('Save arbitration Response:', response)
    if (response.success) {
      router.push({
        path: '/arbitration-preview-print',
        query: {
          data: encodeURIComponent(JSON.stringify(selectedRow.value)),
          type: encodeURIComponent(type.value)
        }
      })
    } else {
      alert('Failed to save arbitration.')
      console.error('Save arbitration Error:', response)
    }
  } catch (error) {
    console.error('Error saving arbitration:', error)
  }
}

const open = (row, t) => {
  selectedRow.value = row
  type.value = t
 if (row.arbitration_award && row.arbitration_award !== '') {
    awards.value = row.arbitration_award
  } else {
    awards.value = ''
  }
  arbitrationRef.value.showModal()
}

const close = () => {
  arbitrationRef.value.close()
}

defineExpose({ open, close })
</script>
