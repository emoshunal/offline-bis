<template>
    <dialog ref="conciliationRef" class="modal">
        <div class="modal-box max-w-sm">
            <h3 style="font-family: satoshi-bold" class="text-xl text-foreground">Conciliation</h3>
            <p class="text-sm text-muted-foreground mb-4">Select a document type to proceed:</p>
            <hr class="border-hair mb-4">
            <div class="flex flex-col  gap-2 items-start">
                <button style="font-family: satoshi" class="btn btn-ghost btn-block justify-start text-left pl-4"
                    @click="printSummons({ purpose: 'Conciliation Proceedings', sequence: 'Conciliation Summons' })">
                    <svg class="w-6 h-6 text-blue-500 dark:text-white" aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M9.5 11.5 11 13l4-3.5M12 20a16.405 16.405 0 0 1-5.092-5.804A16.694 16.694 0 0 1 5 6.666L12 4l7 2.667a16.695 16.695 0 0 1-1.908 7.529A16.406 16.406 0 0 1 12 20Z" />
                    </svg>
                    Conciliation Summons</button>
                <button class="btn btn-ghost btn-block justify-start text-left pl-4" @click="openAgreementModal">
                    <svg class="w-6 h-6 text-blue-500 dark:text-white" aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="m7.171 12.906-2.153 6.411 2.672-.89 1.568 2.34 1.825-5.183m5.73-2.678 2.154 6.411-2.673-.89-1.568 2.34-1.825-5.183M9.165 4.3c.58.068 1.153-.17 1.515-.628a1.681 1.681 0 0 1 2.64 0 1.68 1.68 0 0 0 1.515.628 1.681 1.681 0 0 1 1.866 1.866c-.068.58.17 1.154.628 1.516a1.681 1.681 0 0 1 0 2.639 1.682 1.682 0 0 0-.628 1.515 1.681 1.681 0 0 1-1.866 1.866 1.681 1.681 0 0 0-1.516.628 1.681 1.681 0 0 1-2.639 0 1.681 1.681 0 0 0-1.515-.628 1.681 1.681 0 0 1-1.867-1.866 1.681 1.681 0 0 0-.627-1.515 1.681 1.681 0 0 1 0-2.64c.458-.361.696-.935.627-1.515A1.681 1.681 0 0 1 9.165 4.3ZM14 9a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z" />
                    </svg>
                    Ammicable Settlement</button>
                <button class="btn btn-ghost btn-block justify-start text-left pl-4" @click="printCFA({type: 'Certificate to File Action'})">
                    <svg class="w-6 h-6 text-blue-500 dark:text-white" aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="m7.171 12.906-2.153 6.411 2.672-.89 1.568 2.34 1.825-5.183m5.73-2.678 2.154 6.411-2.673-.89-1.568 2.34-1.825-5.183M9.165 4.3c.58.068 1.153-.17 1.515-.628a1.681 1.681 0 0 1 2.64 0 1.68 1.68 0 0 0 1.515.628 1.681 1.681 0 0 1 1.866 1.866c-.068.58.17 1.154.628 1.516a1.681 1.681 0 0 1 0 2.639 1.682 1.682 0 0 0-.628 1.515 1.681 1.681 0 0 1-1.866 1.866 1.681 1.681 0 0 0-1.516.628 1.681 1.681 0 0 1-2.639 0 1.681 1.681 0 0 0-1.515-.628 1.681 1.681 0 0 1-1.867-1.866 1.681 1.681 0 0 0-.627-1.515 1.681 1.681 0 0 1 0-2.64c.458-.361.696-.935.627-1.515A1.681 1.681 0 0 1 9.165 4.3ZM14 9a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z" />
                    </svg>
                    Certificate to File Action</button>


            </div>

            <div class="modal-action">
                <form method="dialog">

                    <button class="btn btn-error">Close</button>
                </form>
            </div>
        </div>
    </dialog>

<AgreementDialog ref="agreementRef"/>
</template>
<script setup>

import { ref } from 'vue';
import { useRouter } from 'vue-router';
import AgreementDialog from './AgreementDialog.vue';


const router = useRouter();
const selectedRow = ref(null);
const conciliationRef = ref(null);
const agreementRef = ref(null)

const openAgreementModal = () => {
  const docType = 'Conciliation Agreement';
  agreementRef.value.open(selectedRow.value, docType);
}


const printSummons = (payload) => {
    router.push({
        path: "/summons-preview-print",
        query: {
            data: encodeURIComponent(JSON.stringify(selectedRow.value)),
            purpose: encodeURIComponent(payload.purpose),
            sequence: encodeURIComponent(payload.sequence)
        },
    });
};

const printCFA = (payload) => {
  router.push({
    path: '/other-blotter-ceritificate-print',
    query: {
      data: encodeURIComponent(JSON.stringify(selectedRow.value)),
      type: encodeURIComponent(payload.type)
    }
  })
}


const open = (row) => {
    selectedRow.value = row

    conciliationRef.value.showModal();
}

const close = () => {
    conciliationRef.value.close()
}

defineExpose({ open, close });
</script>