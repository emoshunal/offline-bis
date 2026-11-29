<template>
  <dialog ref="remarksModalRef" class="modal bg-gray-900/40 backdrop-blur-sm">
    <div class="modal-box max-w-lg p-0 overflow-hidden rounded-[2.5rem] border border-hair shadow-2xl">
      
      <div class="p-8 bg-muted/50 border-b border-hair">
        <div class="flex items-center gap-4 mb-4">
          <div class="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg shadow-blue-700/20">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
          </div>
          <div>
            <h3 class="text-xl font-black text-foreground uppercase tracking-tight">System <span class="text-primary">Remarks</span></h3>
            <p class="text-[10px] font-black uppercase text-muted-foreground tracking-[0.2em]">Administrative Flags & Notes</p>
          </div>
        </div>

        <div v-if="residentName" class="px-4 py-2 bg-white rounded-xl border border-hair inline-flex items-center gap-2">
          <div class="h-2 w-2 rounded-full bg-primary"></div>
          <span class="text-[11px] font-bold text-gray-600 uppercase tracking-wider">{{ residentName }}</span>
        </div>
      </div>

      <div class="p-8">
        <div class="mb-6">
          <label class="label pt-0">
            <span class="label-text text-[10px] font-black uppercase text-muted-foreground tracking-[0.2em]">Tags & Record Flags</span>
          </label>
          <div class="relative group">
            <textarea 
              v-model="remarksRef" 
              placeholder="e.g. Senior Citizen, Indigent, Pending Case..." 
              class="textarea textarea-bordered w-full h-32 rounded-2xl bg-muted border-none focus:ring-4 focus:ring-primary/10 text-sm font-medium transition-all resize-none p-4 pt-10"
            ></textarea>
            <div class="absolute top-4 left-4 flex items-center gap-2 pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="3"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.51a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
              <span class="text-[9px] font-black uppercase text-primary tracking-widest">Input Tags</span>
            </div>
          </div>
          <div class="mt-3 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" class="text-gray-300"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
            <span class="text-[9px] font-bold text-muted-foreground uppercase tracking-widest leading-none">Separate multiple flags using commas</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-blue-50/50 border border-blue-100 flex gap-4 items-center">
          <div class="text-primary">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </div>
          <p class="text-[10px] font-bold text-blue-800 leading-relaxed uppercase tracking-tight">
            Note: These remarks will be visible to officials during document issuance and on-screen verification.
          </p>
        </div>
      </div>

      <div class="p-8 pt-0 flex flex-col gap-2">
        <button 
          class="btn bg-primary-solid hover:bg-primary-solid/90 border-none text-white h-14 rounded-2xl shadow-xl shadow-blue-700/20 group transition-all"
          @click.prevent="saveRemarks"
          :disabled="isLoading"
        >
          <span v-if="isLoading" class="loading loading-spinner"></span>
          <div v-else class="flex items-center gap-2">
            <span class="text-[11px] font-black uppercase tracking-[0.2em]">Update Resident Flags</span>
            <svg class="group-hover:translate-x-1 transition-transform" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </div>
        </button>
        <button 
          class="btn btn-ghost text-[10px] font-black uppercase tracking-widest text-muted-foreground" 
          type="button" 
          @click="close()"
        >
          Discard Changes
        </button>
      </div>
    </div>
  </dialog>
</template>

<script setup>
import { ref } from 'vue';
import { useResidents } from '../../../../composables/useResidents';
import { useRemarks } from '../../../../composables/useRemarks';

const { updateResidentRemarks } = useResidents();
const { remarks, fetchRemarks } = useRemarks();

const remarksModalRef = ref(null);
const remarksRef = ref('');
const residentId = ref(null);
const residentName = ref(''); // Added to show context
const isLoading = ref(false);

const emit = defineEmits(["remarks-saved"]);

const open = (resident) => {
    resetForm();
    if (resident) {
        // If resident is an object, extract details
        residentId.value = resident.resident_id || resident;
        residentName.value = resident.resident_name || ''; 
        
        fetchRemarks(residentId.value);
        remarksRef.value = remarks.value.tags || '';
    }
    remarksModalRef.value.showModal();
};

const close = () => {
    remarksModalRef.value.close();
};

const resetForm = () => {
    remarksRef.value = '';
    residentId.value = null;
    residentName.value = '';
    isLoading.value = false;
};

const saveRemarks = async () => {
  try {
    if (!residentId.value) return;
    
    isLoading.value = true;
    const response = await updateResidentRemarks({ 
        resident_id: residentId.value, 
        tags: remarksRef.value 
    });

    if (response.success) {
        emit('remarks-saved', residentId.value);
        close();
    }
  } catch (error) {
    console.error('Error saving remarks:', error);
  } finally {
    isLoading.value = false;
  }
};

defineExpose({ open, close });
</script>

<style scoped>
/* Enforce Satoshi Font Branding */
div, h3, p, span, textarea, button {
  font-family: 'Satoshi', sans-serif !important;
}

/* Custom Scrollbar for Textarea */
textarea::-webkit-scrollbar {
  width: 4px;
}
textarea::-webkit-scrollbar-thumb {
  background: #e5e7eb;
  border-radius: 10px;
}
</style>