<template>
  <dialog ref="respondentsRef" class="modal">
    <div class="modal-box max-w-md">
      <h3 class="text-xl font-semibold text-foreground">Respondents List</h3>

      <p class="text-sm text-muted-foreground mt-1">
        Please select a respondent before issuing the Certificate of Appearance.
      </p>
      <select v-model="selectedRespondent" class="select select-neutral w-full mt-4 capitalize">
        <option disabled selected value="">Select Respondent</option>
        <option v-for="(resp, index) in selectedRow?.respondents" :key="index" :value="resp.name">{{ resp.name }}
        </option>
      </select>
      <hr class="border-hair my-4" />
      <div class="modal-action mt-6">
        <button class="btn btn-accent" :disabled="!selectedRespondent" @click="gotoCertificateOfAppearance">
          Issue Certificate of Appearance
        </button>
        <button class="btn" @click="close">Cancel</button>
      </div>
    </div>
  </dialog>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const selectedRow = ref(null)
const type = ref(null)
const router = useRouter()
const respondentsRef = ref(null)
const selectedRespondent = ref("")

const gotoCertificateOfAppearance = async () => {


  router.push({
    path: '/other-blotter-ceritificate-print',
    query: {
      data: encodeURIComponent(JSON.stringify(selectedRow.value)),
      respondent: encodeURIComponent(selectedRespondent.value),
      type: encodeURIComponent(type.value)
    }
  })
  close()
}

const open = (row, t) => {
  selectedRow.value = row
  type.value = t
  console.log('Selected Row for Certificate of Appearance:', selectedRow.value)
  respondentsRef.value.showModal()
}

const close = () => {
  respondentsRef.value.close()
}

defineExpose({ open, close })
</script>
