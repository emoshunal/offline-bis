<!-- Use this design later on  -->

<template>
  <div class="flex min-h-screen bg-gray-50/50 dark:bg-gray-950">
    <aside class="hidden xl:flex w-80 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/50 p-8 flex-col">
      <div class="sticky top-10">
        <div class="mb-10">
          <h2 class="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 mb-1">Registration Portal</h2>
          <h1 class="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Add Resident</h1>
        </div>

        <ul class="space-y-1">
          <li v-for="(step, i) in formSections" :key="i">
            <a :href="'#' + step.id" class="group flex items-center gap-4 py-3 px-4 rounded-2xl transition-all hover:bg-blue-50 dark:hover:bg-blue-950/30">
              <span class="flex h-8 w-8 items-center justify-center rounded-xl bg-gray-100 dark:bg-white/5 text-xs font-black group-hover:bg-blue-600 group-hover:text-white transition-colors">
                {{ i + 1 }}
              </span>
              <span class="text-sm font-bold text-gray-500 group-hover:text-gray-900 dark:group-hover:text-white">
                {{ step.label }}
              </span>
            </a>
          </li>
        </ul>

        <div class="mt-12 p-6 rounded-3xl bg-blue-600 shadow-xl shadow-blue-600/20 text-white">
          <p class="text-xs font-black uppercase tracking-widest opacity-70 mb-2">Admin Tip</p>
          <p class="text-[11px] leading-relaxed font-medium">
            Double-check the <span class="underline">Date of Birth</span>. The system automatically calculates age for demographic reporting.
          </p>
        </div>
      </div>
    </aside>

    <main class="flex-1 p-4 lg:p-12">
      <div class="max-w-5xl mx-auto">
        
        <div class="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p class="text-sm font-bold text-gray-500">Barangay Information System</p>
            <h2 class="text-xs font-medium text-gray-400 mt-1 italic">Please provide accurate data for statutory compliance.</h2>
          </div>
          <div class="flex gap-3">
            <button @click="seed" class="btn btn-ghost btn-sm text-[10px] font-black uppercase tracking-widest text-blue-600">
              Auto-Fill Test Data
            </button>
            <button @click="resetForm" class="btn btn-outline btn-sm rounded-xl px-6 border-gray-200 dark:border-gray-800">
              Reset Form
            </button>
          </div>
        </div>

        <form @submit.prevent="submitForm" class="space-y-8 pb-24">
          
          <section id="identity" class="card bg-white dark:bg-white/[0.02] border border-gray-100 dark:border-gray-800 shadow-sm rounded-[2rem] overflow-hidden">
            <div class="p-8">
              <div class="flex items-center gap-4 mb-8">
                <div class="h-12 w-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                </div>
                <div>
                  <h3 class="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight">Identity Information</h3>
                  <p class="text-xs text-gray-500 font-medium">Legal identifiers and personal demographics</p>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div class="form-control">
                  <label class="label text-[10px] font-black uppercase tracking-widest text-gray-400">First Name</label>
                  <input v-model="form.first_name" type="text" placeholder="Given Name" class="input input-bordered rounded-xl bg-gray-50/50 dark:bg-gray-900 focus:border-blue-600 uppercase" required />
                </div>
                <div class="form-control">
                  <label class="label text-[10px] font-black uppercase tracking-widest text-gray-400">Middle Name</label>
                  <input v-model="form.middle_name" type="text" placeholder="Middle Name" class="input input-bordered rounded-xl bg-gray-50/50 dark:bg-gray-900 uppercase" />
                </div>
                <div class="form-control">
                  <label class="label text-[10px] font-black uppercase tracking-widest text-gray-400">Last Name</label>
                  <input v-model="form.last_name" type="text" placeholder="Surname" class="input input-bordered rounded-xl bg-gray-50/50 dark:bg-gray-900 uppercase" required />
                </div>

                <div class="form-control">
                  <label class="label text-[10px] font-black uppercase tracking-widest text-gray-400">Gender</label>
                  <div class="join w-full">
                    <input v-model="form.gender" class="join-item btn btn-outline flex-1 border-gray-200 dark:border-gray-800 text-xs font-bold" type="radio" name="gender" value="Male" aria-label="Male" />
                    <input v-model="form.gender" class="join-item btn btn-outline flex-1 border-gray-200 dark:border-gray-800 text-xs font-bold" type="radio" name="gender" value="Female" aria-label="Female" />
                  </div>
                </div>

                <div class="form-control">
                  <label class="label text-[10px] font-black uppercase tracking-widest text-gray-400">Date of Birth</label>
                  <input v-model="form.dob" type="date" class="input input-bordered rounded-xl bg-gray-50/50 dark:bg-gray-900" required />
                </div>

                <div class="form-control">
                  <label class="label text-[10px] font-black uppercase tracking-widest text-gray-400">Civil Status</label>
                  <select v-model="form.marital_status" class="select select-bordered rounded-xl bg-gray-50/50 dark:bg-gray-900">
                    <option v-for="s in ['Single', 'Married', 'Widowed', 'Separated']" :key="s" :value="s">{{ s }}</option>
                  </select>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 pt-8 border-t border-gray-100 dark:border-gray-800">
                <div class="flex items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-white/5">
                  <span class="text-xs font-black uppercase tracking-widest text-gray-500">Voter?</span>
                  <input v-model="form.voter" :true-value="1" :false-value="0" type="checkbox" class="toggle toggle-primary" />
                </div>
                <div class="flex items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-white/5">
                  <span class="text-xs font-black uppercase tracking-widest text-gray-500">PWD?</span>
                  <input v-model="form.pwd" :true-value="1" :false-value="0" type="checkbox" class="toggle toggle-accent" />
                </div>
                <div class="form-control">
                  <select v-model="form.vaccination_status" class="select select-sm select-bordered rounded-xl bg-white dark:bg-gray-900">
                    <option value="">Select Vaccination</option>
                    <option>Fully Vaccinated</option>
                    <option>Partially Vaccinated</option>
                    <option>Unvaccinated</option>
                  </select>
                </div>
              </div>
            </div>
          </section>

          <section id="contact" class="card bg-white dark:bg-white/[0.02] border border-gray-100 dark:border-gray-800 shadow-sm rounded-[2rem] overflow-hidden">
            <div class="p-8">
              <div class="flex items-center gap-4 mb-8">
                <div class="h-12 w-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-600/20">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                </div>
                <div>
                  <h3 class="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight">Contact & Address</h3>
                  <p class="text-xs text-gray-500 font-medium">Residential details and communication</p>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div class="form-control">
                  <label class="label text-[10px] font-black uppercase tracking-widest text-gray-400">Residency Status</label>
                  <select v-model="form.residency_status" class="select select-bordered rounded-xl bg-gray-50/50 dark:bg-gray-900">
                    <option v-for="opt in ['Permanent', 'Temporary', 'Boarder', 'Tenant', 'Informal Settler', 'Other']" :key="opt" :value="opt">{{ opt }}</option>
                  </select>
                </div>
                <div class="form-control">
                  <label class="label text-[10px] font-black uppercase tracking-widest text-gray-400">Resident Since</label>
                  <input v-model="form.resident_since" type="date" class="input input-bordered rounded-xl bg-gray-50/50 dark:bg-gray-900" />
                </div>
                <div class="form-control">
                  <label class="label text-[10px] font-black uppercase tracking-widest text-gray-400">Phone Number</label>
                  <input v-model="form.phone" type="text" placeholder="09XX-XXX-XXXX" class="input input-bordered rounded-xl bg-gray-50/50 dark:bg-gray-900" />
                </div>
                <div class="form-control md:col-span-2">
                  <label class="label text-[10px] font-black uppercase tracking-widest text-gray-400">House No. / Street</label>
                  <input v-model="form.house_no_st" type="text" placeholder="123 Mabini St." class="input input-bordered rounded-xl bg-gray-50/50 dark:bg-gray-900" />
                </div>
                <div class="form-control">
                  <label class="label text-[10px] font-black uppercase tracking-widest text-gray-400">{{ bUnit }}</label>
                  <select v-model="sitioName" class="select select-bordered rounded-xl bg-gray-50/50 dark:bg-gray-900 capitalize">
                    <option value="" disabled>Select {{ bUnit }}</option>
                    <option v-for="item in unit" :key="item.barangay_unit_id" :value="item.unit_name">{{ item.unit_name }}</option>
                  </select>
                </div>
              </div>
            </div>
          </section>

          <section id="household" class="card bg-white dark:bg-white/[0.02] border border-gray-100 dark:border-gray-800 shadow-sm rounded-[2rem] overflow-hidden">
            <div class="p-8">
              <div class="flex items-center gap-4 mb-8">
                <div class="h-12 w-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                </div>
                <div>
                  <h3 class="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight">Household & Family</h3>
                  <p class="text-xs text-gray-500 font-medium">Head of family and housing conditions</p>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div class="space-y-4 p-6 rounded-3xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-gray-800">
                  <h4 class="text-xs font-black uppercase tracking-widest text-blue-600">Household Details</h4>
                  <div class="form-control">
                    <label class="label text-[10px] font-black uppercase text-gray-400">Household Position</label>
                    <select v-model="form.household_type" class="select select-bordered rounded-xl bg-white dark:bg-gray-900">
                      <option value="Head">Head of Household</option>
                      <option value="Member">Household Member</option>
                    </select>
                  </div>

                  <div v-if="form.household_type === 'Member'" class="form-control relative">
                    <label class="label text-[10px] font-black uppercase text-gray-400">Head Name</label>
                    <input v-model="search_name_query" @input="onSearch" @focus="onFocusInput" :readonly="inputLocked" class="input input-bordered rounded-xl bg-white dark:bg-gray-900" placeholder="Search Household Head..." />
                    <ul v-if="showResults && searchResults.length" class="absolute top-[100%] left-0 w-full bg-base-100 shadow-2xl rounded-xl z-50 border border-gray-200 p-2 mt-1">
                      <li v-for="res in searchResults" :key="res.resident_id" @click="selectResident(res)" class="p-3 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg cursor-pointer text-xs font-bold uppercase">
                        {{ res.household_head_name }}
                      </li>
                    </ul>
                  </div>
                </div>

                <div v-if="form.household_type === 'Head'" class="space-y-4 p-6 rounded-3xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-gray-800">
                  <h4 class="text-xs font-black uppercase tracking-widest text-emerald-600">Housing Specs</h4>
                  <div class="grid grid-cols-2 gap-4">
                    <div class="form-control">
                      <label class="label text-[10px] font-black uppercase text-gray-400">Ownership</label>
                      <select v-model="form.ownership_status" class="select select-bordered select-sm rounded-lg bg-white dark:bg-gray-900">
                        <option>Owned</option>
                        <option>Renting</option>
                        <option>Caretaker</option>
                      </select>
                    </div>
                    <div class="form-control">
                      <label class="label text-[10px] font-black uppercase text-gray-400">Housing Type</label>
                      <select v-model="form.housing_type" class="select select-bordered select-sm rounded-lg bg-white dark:bg-gray-900">
                        <option>Concrete</option>
                        <option>Wood</option>
                        <option>Mix</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section id="socio" class="card bg-white dark:bg-white/[0.02] border border-gray-100 dark:border-gray-800 shadow-sm rounded-[2rem] overflow-hidden">
            <div class="p-8">
              <div class="flex items-center gap-4 mb-8">
                <div class="h-12 w-12 rounded-2xl bg-amber-500 flex items-center justify-center text-white shadow-lg shadow-amber-500/20">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                </div>
                <div>
                  <h3 class="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight">Socio-Economic Data</h3>
                  <p class="text-xs text-gray-500 font-medium">Income sources and financial assistance</p>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="form-control">
                  <label class="label text-[10px] font-black uppercase tracking-widest text-gray-400">Source of Income</label>
                  <select v-model="form.soi" class="select select-bordered rounded-xl bg-gray-50/50 dark:bg-gray-900">
                    <option v-for="i in ['Employment', 'Business', 'Agriculture', 'Remittance', 'Unemployed', 'None']" :key="i" :value="i">{{ i }}</option>
                  </select>
                </div>
                <div class="form-control">
                  <label class="label text-[10px] font-black uppercase tracking-widest text-gray-400">Monthly Income (₱)</label>
                  <input v-model="form.income" type="text" placeholder="e.g. 15000" class="input input-bordered rounded-xl bg-gray-50/50 dark:bg-gray-900" />
                </div>
              </div>
            </div>
          </section>

        </form>

        <div class="fixed bottom-6 left-[50%] -translate-x-[50%] w-[90%] lg:w-[calc(100%-400px)] z-50">
          <div class="bg-gray-900/90 dark:bg-blue-600/90 backdrop-blur-xl rounded-[2.5rem] p-4 flex items-center justify-between shadow-2xl border border-white/10">
            <div class="hidden md:flex items-center gap-3 pl-6">
              <div class="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></div>
              <p class="text-[10px] font-black uppercase tracking-widest text-white/70">Ready to commit record</p>
            </div>
            <div class="flex gap-4 w-full md:w-auto">
              <button @click="resetForm" class="btn btn-ghost text-white font-black uppercase text-[11px] flex-1 md:flex-none">Discard Changes</button>
              <button @click="submitForm" :disabled="isFormInvalid" class="btn btn-primary bg-white border-none text-blue-600 hover:bg-gray-100 rounded-[1.5rem] px-12 font-black uppercase text-[11px] flex-1 md:flex-none shadow-xl">
                Save Resident Record
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
    <Snackbar ref="snackbar" />
  </div>
</template>

<script setup>
import { computed, ref, reactive, toRaw, watch, onMounted } from 'vue'
import Snackbar from '../../../components/Snackbar.vue'
import { useResidents } from '../../../composables/useResidents'
import { useUsers } from '../../../composables/useUsers'
import { useUnit } from '../../../composables/useUnit'
import { generateDummyResidents } from '../../../seeder/AddResident'

// NAVIGATION LIST
const formSections = [
  { id: 'identity', label: 'Identity' },
  { id: 'contact', label: 'Contact' },
  { id: 'household', label: 'Household' },
  { id: 'socio', label: 'Economic' }
]

const { addResident, searchFamilydHead, searchHouseholdHead } = useResidents()
const { fetchUnit, unit } = useUnit()
const { currentUser } = useUsers()

const snackbar = ref(null)
const bUnit = window.env.barangayUnit
const sitioName = ref('')
const searchResults = ref([])
const showResults = ref(false)
const selectedResident = ref(null)
const search_name_query = ref('')
const inputLocked = ref(false)
let searchTimeout = null

const form = reactive({
  first_name: '', last_name: '', middle_name: '', suffix: '', dob: '', gender: '',
  pob: '', citizenship: 'Filipino', marital_status: 'Single', pwd: 0, voter: 0,
  residency_status: 'Permanent', resident_since: '', house_no_st: '', sitio: '',
  phone: '', soi: '', income: '', household_id: null, household_type: 'Head',
  family_type: 'Head', family_id: null, housing_type: 'Concrete', ownership_status: 'Owned',
  vaccination_status: '', water_system_status: 'Level III', benefits: '',
  added_by_user_id: currentUser.value.user_id
})

onMounted(() => fetchUnit())

const isFormInvalid = computed(() => {
  return (search_name_query.value.trim() !== '' && !selectedResident.value) || !form.first_name || !form.last_name
})

const onSearch = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(async () => {
    if (!search_name_query.value.trim()) return (searchResults.value = [])
    const res = await searchHouseholdHead(search_name_query.value)
    if (res?.success) {
      searchResults.value = res.residents
      showResults.value = true
    }
  }, 300)
}

const selectResident = (res) => {
  search_name_query.value = res.household_head_name
  form.household_id = res.household_id
  selectedResident.value = res
  inputLocked.value = true
  showResults.value = false
}

const onFocusInput = () => {
  if (inputLocked.value) { inputLocked.value = false; selectedResident.value = null; }
  showResults.value = true
}

const submitForm = async () => {
  form.sitio = `${bUnit} ${sitioName.value}`
  const res = await addResident(JSON.parse(JSON.stringify(toRaw(form))))
  if (res.success) {
    resetForm()
    snackbar.value.showSnackbar(`Success: Resident added to the registry!`, 'success')
  } else {
    snackbar.value.showSnackbar(`Error: Could not save record.`, 'error')
  }
}

function resetForm() {
  Object.assign(form, { first_name: '', last_name: '', middle_name: '', dob: '', gender: '', household_id: null, search_name_query: '' })
  search_name_query.value = ''
}

async function seed() {
  await generateDummyResidents()
  alert('Seeded!')
}

watch(() => form.household_type, (val) => { if (val === 'Head') form.family_type = 'Head' })
</script>

<style scoped>
html { scroll-behavior: smooth; }
.font-black { font-weight: 900 !important; }
.input:focus, .select:focus { border-color: var(--color-primary) !important; outline: none; }
</style>