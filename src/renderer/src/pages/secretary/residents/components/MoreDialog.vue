<template>
  <dialog ref="moreDialogRef" class="modal">
    <div class="modal-box max-w-lg p-0 overflow-hidden rounded-[2rem] border border-hair shadow-2xl">
      <div class="p-8 bg-muted/50 border-b border-hair">
        <div class="flex flex-col">
          <h3 class="text-2xl font-black text-foreground uppercase tracking-tight">
            Document <span class="text-primary">Issuance</span>
          </h3>
          <p class="text-[10px] font-black uppercase text-muted-foreground tracking-[0.2em] mt-1">
            Select the type of certification for {{ selectedRow?.resident_name }}
          </p>
        </div>
      </div>

      <div class="p-6 grid grid-cols-2 gap-3">
        <button 
          v-for="doc in documentTypes" 
          :key="doc.name"
          @click="openPurposeModal(doc.name)"
          class="group flex flex-col items-start p-4 rounded-2xl border border-hair bg-white hover:border-primary-solid/40 hover:bg-subtle transition-all text-left"
        >
          <div class="p-2 rounded-xl bg-muted text-muted-foreground group-hover:bg-primary-solid group-hover:text-white transition-colors mb-3">
            <component :is="doc.icon" class="w-5 h-5" />
          </div>
          <span class="text-[11px] font-black uppercase tracking-wider text-foreground group-hover:text-primary">
            {{ doc.name }}
          </span>
        </button>
      </div>

      <div class="p-6 pt-0">
        <form method="dialog">
          <button class="btn btn-ghost btn-block text-[10px] font-black uppercase tracking-widest text-muted-foreground">Cancel Request</button>
        </form>
      </div>
    </div>
  </dialog>

  <dialog v-if="showPurposeModal" open class="modal bg-gray-900/40 backdrop-blur-sm">
    <div class="modal-box max-w-md p-0 overflow-hidden rounded-[2.5rem] border border-hair shadow-2xl">
      
      <div class="p-8 bg-muted/50 border-b border-hair">
        <span class="badge bg-primary-solid text-white border-none text-[9px] font-black uppercase tracking-widest px-3 py-3 mb-3">
          {{ selectedDocument }}
        </span>
        <h3 class="text-xl font-black text-foreground uppercase tracking-tight">Purpose of Request</h3>
        <p class="text-[11px] font-bold text-muted-foreground mt-1">Issuing for: <span class="text-foreground">{{ selectedRow?.resident_name }}</span></p>
      </div>

      <div class="p-8">
        <div v-if="selectedRow && selectedRow.tags" class="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-100 flex gap-4 items-start">
          <div class="p-2 bg-amber-500 rounded-lg text-white">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <span class="text-[10px] font-black uppercase text-amber-600 tracking-widest block mb-1">Important Remarks</span>
            <p class="text-xs font-bold text-amber-900 leading-relaxed">{{ selectedRow?.tags }}</p>
          </div>
        </div>

        <form @submit.prevent="handleSaveCerts">
          <div class="form-control">
            <label class="label pt-0">
              <span class="label-text text-[10px] font-black uppercase text-muted-foreground tracking-widest pb-4">Reason for Issuance</span>
            </label>
            <textarea 
              v-model="purpose" 
              class="textarea textarea-bordered h-32 rounded-2xl bg-muted border-none focus:ring-2 focus:ring-ring/20 text-sm font-medium w-full" 
              placeholder="e.g. For Employment, Travel requirements, etc." 
              required
            ></textarea>
          </div>

          <div class="mt-8 flex flex-col gap-2">
            <button 
              :disabled="loading"
              class="btn bg-primary-solid hover:bg-primary-solid/90 border-none text-white h-14 rounded-2xl shadow-xl shadow-blue-700/20"
            >
              <span v-if="loading" class="loading loading-spinner"></span>
              <span v-else class="text-[11px] font-black uppercase tracking-[0.2em]">Confirm & Issue Document</span>
            </button>
            <button type="button" class="btn btn-ghost text-[10px] font-black uppercase tracking-widest text-muted-foreground" @click="showPurposeModal = false">Go Back</button>
          </div>
        </form>
      </div>
    </div>
  </dialog>
</template>

<script setup>
import { ref, h } from 'vue';
import { useRouter } from 'vue-router';
import { useUsers } from '../../../../composables/useUsers';
import { useCertifications } from '../../../../composables/useCertifications';

// Icons as functional components for cleaner grid rendering
const IconShield = () => h('svg', { fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', 'stroke-width': '2' }, [h('path', { d: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' })]);
const IconHome = () => h('svg', { fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', 'stroke-width': '2' }, [h('path', { d: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' })]);
const IconUser = () => h('svg', { fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', 'stroke-width': '2' }, [h('path', { d: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' })]);
const IconStar = () => h('svg', { fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [h('path', { d: 'M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.562.562 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z' })]);
const IconWallet = () => h('svg', { fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', 'stroke-width': '2' }, [h('path', { d: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z' })]);
const IconBriefcase = () => h('svg', { fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', 'stroke-width': '2' }, [h('path', { d: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' })]);

const documentTypes = [
  { name: 'Barangay Clearance', icon: IconShield },
  { name: 'Certificate of Residency', icon: IconHome },
  { name: 'Certificate of Indigency', icon: IconUser },
  { name: 'Certificate of Good Moral', icon: IconStar },
  { name: 'Certificate of Low Income', icon: IconWallet },
  { name: 'First Time Job Seeker', icon: IconBriefcase },
];

const props = defineProps({ roles: Array });
const router = useRouter();
const { saveCertification } = useCertifications();
const { currentUser } = useUsers();

const moreDialogRef = ref(null);
const selectedRow = ref(null);
const selectedDocument = ref(null);
const showPurposeModal = ref(false);
const purpose = ref('');
const loading = ref(false);

const open = (row) => {
  selectedRow.value = row;
  moreDialogRef.value.showModal();
};

const openPurposeModal = (documentName) => {
  selectedDocument.value = documentName;
  showPurposeModal.value = true;
  moreDialogRef.value.close();
};

const handleSaveCerts = async () => {
  try {
    loading.value = true;
    const response = await saveCertification({
      resident_id: selectedRow.value.resident_id,
      certification_type: selectedDocument.value,
      purpose: purpose.value,
      issued_by_user_id: currentUser.value?.user_id,
    });
    
    if (response.success) {
      const data = {
        ...response,
        resident_name: selectedRow.value.resident_name,
        certification_type: selectedDocument.value,
        purpose: purpose.value,
        issued_by: currentUser.value?.user_role || "Barangay Official",
        date_issued: new Date().toISOString(),
      };

      router.push({
        path: "/certificate-preview-print",
        query: { data: encodeURIComponent(JSON.stringify(data)) },
      });
    }
  } catch (error) {
    console.error("Failed certification: ", error);
  } finally {
    loading.value = false;
  }
};

defineExpose({ open });
</script>

<style scoped>
h3, p, span, button, textarea {
  font-family: 'Satoshi', sans-serif !important;
}
</style>