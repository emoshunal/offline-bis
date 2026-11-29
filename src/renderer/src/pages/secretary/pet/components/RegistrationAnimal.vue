<template>
  <div class="py-6 max-w-5xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <p class="text-[10px] font-black uppercase tracking-[0.25em] text-secondary">Animal Registry</p>
        <h1 class="text-3xl font-black">{{ isEdit ? 'Edit Animal Record' : 'Register an Animal' }}</h1>
        <p v-if="isEdit && form.registration_no" class="font-mono text-sm text-primary">{{ form.registration_no }}</p>
      </div>
      <button class="btn btn-ghost btn-sm" @click="router.push('/pet-registration')">← Back to registry</button>
    </div>

    <div v-if="error" role="alert" class="alert alert-error alert-soft text-sm">{{ error }}</div>

    <form class="grid lg:grid-cols-3 gap-6" @submit.prevent="save">
      <!-- Photo -->
      <div class="bg-base-100 border border-base-300 rounded-2xl p-6 flex flex-col items-center gap-4">
        <div class="w-48 h-48 rounded-2xl bg-base-200 overflow-hidden grid place-items-center border border-base-300">
          <img v-if="form.photo" :src="form.photo" class="w-full h-full object-cover" />
          <svg v-else xmlns="http://www.w3.org/2000/svg" class="w-16 h-16 text-base-content/20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
          </svg>
        </div>
        <input type="file" accept="image/*" class="file-input file-input-sm w-full" @change="onPhoto" />
        <button v-if="form.photo" type="button" class="btn btn-xs btn-ghost" @click="form.photo = null">Remove photo</button>
        <p class="text-[11px] text-muted-foreground text-center">Photos are resized automatically to keep the database small.</p>

        <div class="w-full border-t border-base-300 pt-4 space-y-3">
          <label class="flex flex-col gap-1">
            <span class="text-xs font-bold">Record status</span>
            <select v-model="form.status" class="select select-sm w-full">
              <option v-for="s in PET_STATUSES" :key="s">{{ s }}</option>
            </select>
          </label>
          <label class="flex items-center gap-2">
            <input v-model="form.sterilized" type="checkbox" class="checkbox checkbox-sm checkbox-primary" :true-value="1" :false-value="0" />
            <span class="text-sm">Spayed / neutered</span>
          </label>
        </div>
      </div>

      <!-- Animal details -->
      <div class="lg:col-span-2 space-y-6">
        <section class="bg-base-100 border border-base-300 rounded-2xl p-6">
          <h2 class="font-black text-sm uppercase tracking-widest text-muted-foreground mb-4">Animal Details</h2>
          <div class="grid md:grid-cols-3 gap-4">
            <label class="flex flex-col gap-1 md:col-span-2">
              <span class="text-xs font-bold">Name <span class="text-error">*</span></span>
              <input v-model="form.name" class="input w-full uppercase" required />
            </label>
            <label class="flex flex-col gap-1">
              <span class="text-xs font-bold">Species <span class="text-error">*</span></span>
              <select v-model="form.species" class="select w-full" required>
                <option v-for="s in SPECIES" :key="s">{{ s }}</option>
              </select>
            </label>
            <label class="flex flex-col gap-1">
              <span class="text-xs font-bold">Breed</span>
              <input v-model="form.breed" class="input w-full" placeholder="e.g. Aspin, Puspin" />
            </label>
            <label class="flex flex-col gap-1">
              <span class="text-xs font-bold">Sex</span>
              <select v-model="form.sex" class="select w-full">
                <option :value="null">—</option>
                <option>Male</option>
                <option>Female</option>
              </select>
            </label>
            <label class="flex flex-col gap-1">
              <span class="text-xs font-bold">Birth date (approx.)</span>
              <input v-model="form.birth_date" type="date" class="input w-full" :max="today" />
            </label>
            <label class="flex flex-col gap-1">
              <span class="text-xs font-bold">Color</span>
              <input v-model="form.color" class="input w-full" />
            </label>
            <label class="flex flex-col gap-1">
              <span class="text-xs font-bold">Weight (kg)</span>
              <input v-model="form.weight" type="number" min="0" step="0.1" class="input w-full" />
            </label>
            <label class="flex flex-col gap-1 md:col-span-3">
              <span class="text-xs font-bold">Distinguishing marks</span>
              <textarea v-model="form.markings" class="textarea w-full" rows="2" placeholder="Scars, spots, collar, tag…"></textarea>
            </label>
          </div>
        </section>

        <section class="bg-base-100 border border-base-300 rounded-2xl p-6">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-black text-sm uppercase tracking-widest text-muted-foreground">Owner</h2>
            <span v-if="form.owner_resident_id" class="badge badge-primary badge-soft">Linked to resident record</span>
          </div>
          <div class="relative mb-4">
            <label class="input w-full">
              <svg class="h-4 w-4 opacity-50" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
              <input v-model="ownerQuery" placeholder="Search registered residents to fill in the owner…" @input="searchOwner" />
            </label>
            <ul v-if="ownerResults.length" class="absolute z-20 mt-1 w-full menu bg-base-100 border border-base-300 rounded-xl shadow-lg">
              <li v-for="r in ownerResults" :key="r.resident_id">
                <a @click="pickOwner(r)">
                  <span class="font-bold">{{ r.resident_name }}</span>
                  <span class="text-xs text-muted-foreground">{{ r.address }}</span>
                </a>
              </li>
            </ul>
          </div>
          <div class="grid md:grid-cols-2 gap-4">
            <label class="flex flex-col gap-1">
              <span class="text-xs font-bold">Owner's name <span class="text-error">*</span></span>
              <input v-model="form.owner_name" class="input w-full" required @input="form.owner_resident_id = null" />
            </label>
            <label class="flex flex-col gap-1">
              <span class="text-xs font-bold">Contact number</span>
              <input v-model="form.owner_contact" class="input w-full" />
            </label>
            <label class="flex flex-col gap-1 md:col-span-2">
              <span class="text-xs font-bold">Address</span>
              <input v-model="form.owner_address" class="input w-full" />
            </label>
            <label class="flex flex-col gap-1 md:col-span-2">
              <span class="text-xs font-bold">Remarks</span>
              <textarea v-model="form.remarks" class="textarea w-full" rows="2"></textarea>
            </label>
          </div>
        </section>

        <section v-if="!isEdit" class="bg-base-100 border border-base-300 rounded-2xl p-6">
          <label class="flex items-center gap-2 mb-3">
            <input v-model="addRabies" type="checkbox" class="checkbox checkbox-sm checkbox-primary" />
            <span class="font-bold text-sm">Record an anti-rabies vaccination now</span>
          </label>
          <div v-if="addRabies" class="grid md:grid-cols-3 gap-4">
            <label class="flex flex-col gap-1">
              <span class="text-xs font-bold">Date given</span>
              <input v-model="rabies.date_given" type="date" class="input w-full" :max="today" />
            </label>
            <label class="flex flex-col gap-1">
              <span class="text-xs font-bold">Next due</span>
              <input v-model="rabies.next_due" type="date" class="input w-full" />
            </label>
            <label class="flex flex-col gap-1">
              <span class="text-xs font-bold">Administered by</span>
              <input v-model="rabies.administered_by" class="input w-full" placeholder="e.g. Municipal Vet Office" />
            </label>
          </div>
        </section>

        <div class="flex justify-end gap-2">
          <button type="button" class="btn btn-ghost" @click="router.push('/pet-registration')">Cancel</button>
          <button class="btn btn-primary" :disabled="saving">
            <span v-if="saving" class="loading loading-spinner loading-xs"></span>
            {{ isEdit ? 'Save Changes' : 'Register Animal' }}
          </button>
        </div>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { petsApi, resizeImage, SPECIES, PET_STATUSES } from '../../../../composables/usePets'

const route = useRoute()
const router = useRouter()
const today = new Date().toISOString().slice(0, 10)

const blank = () => ({
  name: '',
  species: 'Dog',
  breed: '',
  sex: null,
  birth_date: '',
  color: '',
  markings: '',
  weight: null,
  sterilized: 0,
  photo: null,
  owner_resident_id: null,
  owner_name: '',
  owner_contact: '',
  owner_address: '',
  status: 'Active',
  remarks: ''
})

const form = ref(blank())
const isEdit = computed(() => !!form.value.pet_id)
const error = ref('')
const saving = ref(false)
const addRabies = ref(false)
const rabies = ref({ date_given: today, next_due: '', administered_by: '' })

// Default the next dose to one year after the date given.
watch(
  () => rabies.value.date_given,
  (d) => {
    if (!d) return
    const n = new Date(d + 'T00:00:00')
    n.setFullYear(n.getFullYear() + 1)
    rabies.value.next_due = n.toISOString().slice(0, 10)
  },
  { immediate: true }
)

// --- owner lookup
const ownerQuery = ref('')
const ownerResults = ref([])
let timer = null
function searchOwner() {
  clearTimeout(timer)
  const q = ownerQuery.value.trim()
  if (q.length < 2) {
    ownerResults.value = []
    return
  }
  timer = setTimeout(async () => {
    const res = await window.api.searchResident(q)
    ownerResults.value = res.success ? res.residents : []
  }, 250)
}
function pickOwner(r) {
  form.value.owner_resident_id = r.resident_id
  form.value.owner_name = r.resident_name
  form.value.owner_contact = r.pn || form.value.owner_contact
  form.value.owner_address = r.address || form.value.owner_address
  ownerQuery.value = ''
  ownerResults.value = []
}

async function onPhoto(e) {
  const file = e.target.files[0]
  if (!file) return
  try {
    form.value.photo = await resizeImage(file)
  } catch (err) {
    error.value = err.message
  }
}

async function save() {
  error.value = ''
  saving.value = true
  try {
    const res = await petsApi.save(form.value)
    const petId = form.value.pet_id || res.pet_id
    if (!isEdit.value && addRabies.value && rabies.value.date_given) {
      await petsApi.addVaccination({ pet_id: petId, vaccine: 'Anti-Rabies', ...rabies.value })
    }
    router.push({ path: '/pet-registration', query: { saved: petId } })
  } catch (err) {
    error.value = err.message
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  if (route.query.id) {
    try {
      const pet = await petsApi.get(route.query.id)
      delete pet.vaccinations
      form.value = pet
    } catch (err) {
      error.value = err.message
    }
  }
})
</script>
