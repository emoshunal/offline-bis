<template>
  <dialog ref="dlg" class="modal">
    <div class="modal-box max-w-3xl p-0 overflow-hidden">
      <div class="flag-stripe"></div>
      <div v-if="loading" class="p-16 text-center"><span class="loading loading-spinner loading-lg text-primary"></span></div>
      <div v-else-if="error" class="p-8">
        <div role="alert" class="alert alert-error alert-soft">{{ error }}</div>
        <div class="modal-action"><button class="btn" @click="close">Close</button></div>
      </div>

      <div v-else-if="pet" class="p-6 space-y-5">
        <!-- Header -->
        <div class="flex gap-5">
          <div class="w-32 h-32 rounded-2xl bg-base-200 overflow-hidden shrink-0 border border-base-300 grid place-items-center">
            <img v-if="pet.photo" :src="pet.photo" class="w-full h-full object-cover" />
            <span v-else class="text-4xl">{{ speciesIcon(pet.species) }}</span>
          </div>
          <div class="flex-1 min-w-0">
            <p class="font-mono text-xs text-primary font-bold">{{ pet.registration_no }}</p>
            <h3 class="text-3xl font-black tracking-tight truncate">{{ pet.name }}</h3>
            <p class="text-sm text-muted-foreground">
              {{ pet.species }}<template v-if="pet.breed"> · {{ pet.breed }}</template>
              <template v-if="pet.sex"> · {{ pet.sex }}</template> · {{ ageFrom(pet.birth_date) }}
            </p>
            <div class="flex flex-wrap gap-2 mt-2">
              <span class="badge" :class="VAX_BADGE[pet.vaccination_status]">{{ pet.vaccination_status }}</span>
              <span class="badge" :class="pet.status === 'Active' ? 'badge-ghost' : 'badge-warning'">{{ pet.status }}</span>
              <span v-if="pet.sterilized" class="badge badge-info badge-soft">Spayed / neutered</span>
            </div>
          </div>
          <div class="hidden sm:flex flex-col items-center gap-1">
            <div class="bg-white p-2 rounded-xl border border-base-300">
              <QrcodeVue :value="pet.registration_no" :size="96" level="M" />
            </div>
            <span class="text-[9px] text-muted-foreground uppercase">Scan to verify</span>
          </div>
        </div>

        <!-- Details -->
        <div class="grid sm:grid-cols-2 gap-4 text-sm">
          <div class="bg-muted/60 rounded-xl p-4">
            <p class="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Owner</p>
            <p class="font-bold">{{ pet.owner_name }}</p>
            <p class="text-muted-foreground">{{ pet.owner_contact || 'No contact number' }}</p>
            <p class="text-muted-foreground">{{ pet.owner_address || '' }}</p>
            <span v-if="pet.owner_resident_id" class="badge badge-primary badge-soft badge-sm mt-1">Registered resident</span>
          </div>
          <div class="bg-muted/60 rounded-xl p-4">
            <p class="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Description</p>
            <p>Color: <b>{{ pet.color || '—' }}</b> · Weight: <b>{{ pet.weight ? pet.weight + ' kg' : '—' }}</b></p>
            <p class="text-muted-foreground">{{ pet.markings || 'No distinguishing marks recorded.' }}</p>
            <p v-if="pet.remarks" class="text-muted-foreground mt-1 italic">{{ pet.remarks }}</p>
          </div>
        </div>

        <!-- Vaccinations -->
        <div>
          <div class="flex items-center justify-between mb-2">
            <h4 class="font-black text-sm uppercase tracking-widest text-muted-foreground">Vaccination History</h4>
            <button class="btn btn-xs btn-primary btn-soft" @click="showVaxForm = !showVaxForm">
              {{ showVaxForm ? 'Cancel' : '+ Add vaccination' }}
            </button>
          </div>

          <form v-if="showVaxForm" class="grid sm:grid-cols-4 gap-2 bg-muted/60 p-3 rounded-xl mb-3" @submit.prevent="addVax">
            <select v-model="vax.vaccine" class="select select-sm" required>
              <option v-for="v in VACCINES" :key="v">{{ v }}</option>
            </select>
            <input v-model="vax.date_given" type="date" class="input input-sm" :max="today" required title="Date given" />
            <input v-model="vax.next_due" type="date" class="input input-sm" title="Next due" />
            <input v-model="vax.administered_by" class="input input-sm" placeholder="Administered by" />
            <p v-if="vaxError" class="text-error text-xs sm:col-span-3">{{ vaxError }}</p>
            <button class="btn btn-sm btn-primary sm:col-start-4">Save</button>
          </form>

          <table class="table table-sm">
            <thead><tr><th>Vaccine</th><th>Date given</th><th>Next due</th><th>By</th><th></th></tr></thead>
            <tbody>
              <tr v-for="v in pet.vaccinations" :key="v.vaccination_id">
                <td class="font-bold">{{ v.vaccine }}</td>
                <td>{{ formatDate(v.date_given) }}</td>
                <td :class="v.next_due && v.next_due < today ? 'text-error font-bold' : ''">{{ formatDate(v.next_due) }}</td>
                <td>{{ v.administered_by || '—' }}</td>
                <td class="text-right"><button class="btn btn-xs btn-ghost text-error" @click="removeVax(v)">Remove</button></td>
              </tr>
              <tr v-if="!pet.vaccinations.length"><td colspan="5" class="text-center text-muted-foreground py-4">No vaccinations recorded.</td></tr>
            </tbody>
          </table>
        </div>

        <div class="modal-action mt-0">
          <button class="btn btn-ghost text-error mr-auto" @click="remove">Delete record</button>
          <RouterLink :to="`/pet-tag/${pet.pet_id}`" class="btn btn-ghost">Print ID Tag</RouterLink>
          <RouterLink :to="`/register-animal?id=${pet.pet_id}`" class="btn btn-ghost">Edit</RouterLink>
          <button class="btn btn-primary" @click="close">Close</button>
        </div>
      </div>
    </div>
    <form method="dialog" class="modal-backdrop"><button>close</button></form>
  </dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import QrcodeVue from 'qrcode.vue'
import { petsApi, ageFrom, VAX_BADGE, VACCINES } from '../../../../composables/usePets'
import { formatDate } from '../../../../composables/useTreasury'

const emit = defineEmits(['changed'])
const dlg = ref(null)
const pet = ref(null)
const loading = ref(false)
const error = ref('')
const today = new Date().toISOString().slice(0, 10)

const showVaxForm = ref(false)
const vax = ref({})
const vaxError = ref('')

const speciesIcon = (s) => ({ Dog: '🐕', Cat: '🐈', Livestock: '🐄', Poultry: '🐓' })[s] || '🐾'

watch(
  () => vax.value.date_given,
  (d) => {
    if (!d || !/rabies/i.test(vax.value.vaccine || '')) return
    const n = new Date(d + 'T00:00:00')
    n.setFullYear(n.getFullYear() + 1)
    vax.value.next_due = n.toISOString().slice(0, 10)
  }
)

async function reload(key) {
  loading.value = true
  error.value = ''
  try {
    pet.value = await petsApi.get(key ?? pet.value.pet_id)
  } catch (err) {
    error.value = err.message
    pet.value = null
  } finally {
    loading.value = false
  }
}

async function open(key) {
  showVaxForm.value = false
  vax.value = { vaccine: 'Anti-Rabies', date_given: today, next_due: '', administered_by: '' }
  dlg.value?.showModal()
  await reload(key)
  return !!pet.value
}

function close() {
  dlg.value?.close()
}

async function addVax() {
  vaxError.value = ''
  try {
    await petsApi.addVaccination({ ...vax.value, pet_id: pet.value.pet_id })
    showVaxForm.value = false
    vax.value = { vaccine: 'Anti-Rabies', date_given: today, next_due: '', administered_by: '' }
    await reload()
    emit('changed')
  } catch (err) {
    vaxError.value = err.message
  }
}

async function removeVax(v) {
  if (!confirm(`Remove the ${v.vaccine} record from ${formatDate(v.date_given)}?`)) return
  await petsApi.deleteVaccination(v.vaccination_id)
  await reload()
  emit('changed')
}

async function remove() {
  if (!confirm(`Delete ${pet.value.name} (${pet.value.registration_no}) and its vaccination history? This cannot be undone.\n\nTip: set the status to Deceased or Transferred instead to keep the history.`)) return
  try {
    await petsApi.remove(pet.value.pet_id)
    close()
    emit('changed')
  } catch (err) {
    error.value = err.message
  }
}

defineExpose({ open, close })
</script>
