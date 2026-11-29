<template>
  <dialog ref="dialogRef" class="modal bg-gray-900/40 backdrop-blur-sm">
    <div class="modal-box max-w-lg p-0 overflow-hidden rounded-[2.5rem] border border-hair shadow-2xl">
      
      <div class="p-8 bg-muted/50 border-b border-hair">
        <div class="flex items-center gap-4 mb-4">
          <div class="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg shadow-blue-700/20">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </div>
          <div>
            <h3 class="text-xl font-black text-foreground uppercase tracking-tight">Modify <span class="text-primary">Purpose</span></h3>
            <p class="text-[10px] font-black uppercase text-muted-foreground tracking-[0.2em]">Record Amendment Protocol</p>
          </div>
        </div>

        <div class="flex items-center justify-between bg-white p-4 rounded-2xl border border-hair">
          <div class="flex flex-col">
            <span class="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Resident</span>
            <span class="text-xs font-black text-foreground uppercase">{{ selectedRow?.resident_name }}</span>
          </div>
          <div class="h-8 w-[1px] bg-muted"></div>
          <div class="flex flex-col text-right">
            <span class="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Document</span>
            <span class="text-xs font-black text-primary uppercase">{{ selectedDocument }}</span>
          </div>
        </div>
      </div>

      <div class="p-8">
        <form @submit.prevent="handleSaveCerts">
          <div class="form-control mb-2">
            <label class="label pt-0">
              <span class="label-text text-[10px] font-black uppercase text-muted-foreground tracking-[0.2em]">Official Purpose of Request</span>
            </label>
            <div class="relative group">
              <textarea 
                v-model="purpose" 
                :class="[
                  'textarea w-full h-32 rounded-2xl bg-muted border-none focus:ring-4 text-sm font-medium transition-all resize-none p-5 pt-10',
                  message ? 'ring-2 ring-rose-500/20 bg-rose-50/30' : 'focus:ring-primary/10'
                ]"
                placeholder="Enter the updated reason for issuance..."
              ></textarea>
              
              <div class="absolute top-4 left-5 flex items-center gap-2 pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" :stroke="message ? '#e11d48' : 'var(--color-primary)'" stroke-width="3"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                <span :class="['text-[9px] font-black uppercase tracking-widest', message ? 'text-rose-500' : 'text-primary']">
                  Update Narrative
                </span>
              </div>
            </div>
            
            <div v-if="message" class="mt-3 flex items-center gap-2 animate-bounce">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#e11d48" stroke-width="3"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
              <span class="text-[9px] font-black text-rose-500 uppercase tracking-widest">Action Required: Field cannot be empty</span>
            </div>
          </div>

          <div class="mt-10 flex flex-col gap-2">
            <button 
              class="btn bg-primary hover:bg-blue-800 border-none text-white h-14 rounded-2xl shadow-xl shadow-blue-700/20 group"
              :disabled="isLoading"
            >
              <span v-if="isLoading" class="loading loading-spinner"></span>
              <div v-else class="flex items-center gap-2">
                <span class="text-[11px] font-black uppercase tracking-[0.2em]">Apply Record Updates</span>
                <svg class="group-hover:rotate-12 transition-transform" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg>
              </div>
            </button>
            <button 
              type="button" 
              class="btn btn-ghost text-[10px] font-black uppercase tracking-widest text-muted-foreground" 
              @click="closeModal"
            >
              Discard Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  </dialog>
</template>

<script setup>
import { ref } from 'vue'
import { useCertifications } from '../../../../composables/useCertifications'

const { fetchCerts, editCertification } = useCertifications();

const dialogRef = ref(null)
const selectedRow = ref(null)
const purpose = ref(null)
const selectedDocument = ref(null)
const message = ref(false)
const isLoading = ref(false)

function open(data, doc) {
  selectedRow.value = data
  selectedDocument.value = doc
  purpose.value = selectedRow.value.purpose
  message.value = false
  isLoading.value = false
  dialogRef.value?.showModal()
}

function closeModal() {
  dialogRef.value?.close()
}

const handleSaveCerts = async () => {
  if (!purpose.value || purpose.value.trim() === '') {
    message.value = true
    return
  }

  try {
    isLoading.value = true
    message.value = false
    
    await editCertification({
      cert_id: selectedRow.value.certification_id,
      purpose: purpose.value
    });

    // Update local state and refresh registry
    selectedRow.value.purpose = purpose.value
    fetchCerts(selectedDocument.value)
    closeModal()
  } catch (err) {
    // Replace standard alert with something better if you have a toast system
    alert("A problem occured on your request. Please try again.")
  } finally {
    isLoading.value = false
  }
}

defineExpose({
  open,
  close: closeModal
})
</script>

<style scoped>
div, h3, p, span, textarea, button {
  font-family: 'Satoshi', sans-serif !important;
}

.textarea::-webkit-scrollbar {
  width: 4px;
}
.textarea::-webkit-scrollbar-thumb {
  background: #e5e7eb;
  border-radius: 10px;
}
</style>