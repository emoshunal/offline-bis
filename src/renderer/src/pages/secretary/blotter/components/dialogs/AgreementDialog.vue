<template>
  <dialog ref="agreementRef" class="modal">
    <div class="modal-box max-w-md">
      <h3 class="text-xl font-semibold text-foreground">Agreed Terms</h3>

      <p class="text-sm text-muted-foreground mt-1">
        Please list all the terms agreed upon by both parties.
      </p>

      <hr class="border-hair my-4" />

      <form method="dialog" @submit.prevent>
        <!-- Dynamic Terms -->
        <div class="space-y-3">
          <div v-for="(term, index) in terms" :key="index" class="flex items-center gap-2">
            <div class="flex-1">
              <label class="label">
                <span class="label-text">Term {{ index + 1 }}</span>
              </label>
              <input v-model="terms[index]" class="input input-bordered w-full" placeholder="Enter term" />
            </div>

            <!-- Remove button -->
            <button v-if="terms.length > 1" class="btn btn-error btn-circle btn-sm mt-6" type="button"
              @click="removeTerm(index)">
              ✕
            </button>
          </div>
        </div>

        <button class="btn btn-sm btn-outline text-muted-foreground rounded-xl w-full mt-4" type="button" @click="addTerm">
          <svg class="w-4 h-4 text-muted-foreground dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"
            width="24" height="24" fill="none" viewBox="0 0 24 24">
            <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M5 12h14m-7 7V5" />
          </svg>
          Add another term
        </button>

        <!-- Actions -->
        <div class="modal-action mt-6">
          <button class="btn btn-accent" @click="saveAgreementData">Issue Agreement</button>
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
const agreementRef = ref(null)
const router = useRouter()
const type = ref('')
const terms = ref([''])

const addTerm = () => {
  terms.value.push('')
}

const removeTerm = (index) => {
  terms.value.splice(index, 1)
}

const saveAgreementData = async () => {
  try {
    const finalTerms = JSON.stringify(terms.value)

      const response = await saveAgreement(selectedRow.value.blotter_id, finalTerms, type.value)
      if (response.success) {
        router.push({
          path: '/agreement-preview-print',
          query: {
            data: encodeURIComponent(JSON.stringify(selectedRow.value)),
            type: encodeURIComponent(type.value)
          }
        })
        
      } else {
        alert('Failed to save agreement.')
        console.error('Save Agreement Error:', response)
      }
    
  } catch (error) {
    console.error('Error saving agreement:', error)
  }
}

const open = (row, t) => {
  selectedRow.value = row
  type.value = t

  let source = null


  if (t === 'Mediation Agreement') {
    source = row.mediation_agreement
  } 
  else if (t === 'Conciliation Agreement') {
    source = row.conciliation_agreement
  } 
  else if (t === 'Arbitration Agreement') {
    source = row.arbitration_award
  }


  if (source && source !== '') {
    try {
      terms.value = JSON.parse(source)
    } catch (err) {
      console.error('Error parsing agreement JSON:', err)
      terms.value = ['']
    }
  } else {
    terms.value = ['']
  }

  agreementRef.value.showModal()
}


const close = () => {
  agreementRef.value.close()
}

defineExpose({
  open,
  close
})

</script>
