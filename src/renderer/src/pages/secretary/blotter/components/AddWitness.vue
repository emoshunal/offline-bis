<template>
  <dialog ref="addWitnessRef" class="modal modal-bottom sm:modal-middle">
    <div class="modal-box w-full max-w-xl p-0 overflow-hidden bg-white border border-hair rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
      
      <div class="p-6 border-b border-gray-50 bg-white sticky top-0 z-10">
        <div class="flex justify-between items-center">
          <div>
            <h3 class="text-lg font-black tracking-tight text-foreground uppercase">Witness Registry</h3>
            <p class="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">
              Case: <span class="text-primary">{{ selectedRow?.blotter_case_no || 'N/A' }}</span>
            </p>
          </div>
          <button @click="close" class="btn btn-sm btn-circle btn-ghost">✕</button>
        </div>
      </div>

      <div class="p-6 overflow-y-auto custom-scrollbar bg-muted/30 space-y-4">
        <div v-if="witnesses.length === 0" class="py-12 text-center border-2 border-dashed border-hair rounded-2xl">
          <p class="text-xs font-black uppercase text-muted-foreground tracking-widest">No witnesses listed yet</p>
          <button @click="addWitness" class="btn btn-ghost btn-xs text-blue-600 mt-2 font-black">
            + Click to add
          </button>
        </div>

        <div v-for="(witness, index) in witnesses" :key="index"
             class="group relative bg-white border border-hair rounded-xl p-5 shadow-sm hover:border-blue-200 transition-all">
          
          <div class="flex justify-between items-center mb-4">
            <span class="flex items-center gap-2">
              <span class="w-6 h-6 flex items-center justify-center bg-gray-900 text-white text-[10px] font-black rounded-lg">
                {{ index + 1 }}
              </span>
              <span class="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Witness Personal Data</span>
            </span>
            <button @click="removeWitness(index)" 
                    class="btn btn-ghost btn-xs text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
              Remove Entry
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="md:col-span-2">
              <label class="text-[10px] font-black uppercase text-muted-foreground ml-1 mb-1 block">Full Legal Name</label>
              <input type="text" v-model="witness.name" placeholder="Juan Dela Cruz"
                     class="input input-bordered w-full rounded-xl capitalize bg-muted/50 border-hair text-sm font-bold focus:ring-1 focus:ring-blue-500" />
            </div>
            
            <div>
              <label class="text-[10px] font-black uppercase text-muted-foreground ml-1 mb-1 block">Contact Number</label>
              <input type="text" v-model="witness.contact" placeholder="09XX XXX XXXX"
                     class="input input-bordered w-full rounded-xl bg-muted/50 border-hair text-sm font-bold focus:ring-1 focus:ring-blue-500" />
            </div>

            <div class="md:col-span-2">
              <label class="text-[10px] font-black uppercase text-muted-foreground ml-1 mb-1 block">Permanent Address</label>
              <textarea v-model="witness.address" rows="2" placeholder="House #, Street, Barangay"
                        class="textarea textarea-bordered w-full rounded-xl capitalize bg-muted/50 border-hair text-sm font-bold focus:ring-1 focus:ring-blue-500"></textarea>
            </div>
          </div>
        </div>
      </div>

      <div class="p-6 border-t border-gray-50 bg-white flex justify-between items-center">
        <button type="button" class="btn btn-ghost btn-sm font-black text-[10px] uppercase tracking-widest text-blue-600 hover:bg-subtle" 
                @click="addWitness">
          + Add Another Witness
        </button>

        <div class="flex gap-2">
          <button type="button" class="btn btn-ghost btn-sm font-black text-[10px] uppercase tracking-widest text-muted-foreground" @click="close">
            Cancel
          </button>
          <button type="button" class="btn btn-neutral btn-sm px-6 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-gray-200"
                  :disabled="witnesses.length === 0" @click="saveWitnesses">
            Commit Changes
          </button>
        </div>
      </div>
    </div>
  </dialog>
  <Snackbar ref="snackbar" />
</template>

<script setup>
import { ref } from 'vue'
import { useBlotter } from '../../../../composables/useBlotter' 
import Snackbar from '../../../../components/Snackbar.vue'

const { addWitnessToBlotter } = useBlotter()
const snackbar = ref('')
const addWitnessRef = ref(null)
const selectedRowId = ref(null)
const selectedRow = ref(null)


const witnesses = ref([])

const open = (row) => {
    selectedRowId.value = row
    selectedRow.value = row

    let existing = []
    try {
        if (typeof row.witnesses === 'string') {
            existing = row.witnesses ? JSON.parse(row.witnesses) : []
        } else if (Array.isArray(row.witnesses)) {
            existing = row.witnesses
        } else {
            existing = []
        }
    } catch (err) {
        console.error('Failed parsing row.witnesses:', err)
        existing = []
    }

    witnesses.value = existing.map(w => ({ 
        name: w.name ?? '', 
        contact: w.contact ?? '', 
        address: w.address ?? '' 
    }))

    console.log('Witness check', existing)
    addWitnessRef.value?.showModal()
}
// const open = (row, existingWitnesses = []) => {
//     selectedRowId.value = row
//     selectedRow.value = row
//     console.warn("Selected id ", selectedRowId.value.blotter_id)
//     witnesses.value = existingWitnesses.map(w => ({ ...w }))

//     addWitnessRef.value.showModal()
// }


const close = () => {
    addWitnessRef.value.close()
}


const addWitness = () => {
    witnesses.value.push({ name: '', contact: '', address: '' })
}


const removeWitness = (index) => {
    witnesses.value.splice(index, 1)
}

const saveWitnesses = async() => {
    const jsonString = JSON.stringify(witnesses.value)   
    console.log('Saving witnesses for blotter:', selectedRowId.value.blotter_id, jsonString)

    try{
        const response = await addWitnessToBlotter(selectedRowId.value.blotter_id, jsonString)

        console.warn('Response from addWitnessToBlotter:', selectedRowId.value.blotter_id)
        if (response.success) {
            snackbar.value.showSnackbar('Witness has been added to the case', 'success')
            close()
            console.log('Witnesses saved successfully')
           
        } else {
            console.error('Failed to save witnesses')   
        }
    }catch(error){
        console.error('Error saving witnesses:', error)
    }
 
}

defineExpose({
    open,
    close
})
</script>
<style scoped>
.font-black { font-weight: 900 !important; }

/* Custom Scrollbar for administrative feel */
.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }

/* Remove default input focus rings and use custom */
.input:focus, .textarea:focus {
  outline: none;
  border-color: #3b82f6;
}
</style>