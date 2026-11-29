<template>
  <dialog id="blotterModal" ref="blotterModalRef" class="modal backdrop-blur-md ">
    <!-- <div class="modal-box max-w-4xl p-0 overflow-hidden rounded-2xl border border-white/20 shadow-2xl bg-muted dark:bg-gray-950"> -->

    <form
      method="dialog"
      @submit.prevent="saveBlotter"
      class="modal-box max-w-4xl max-h-[80vh] overflow-y-auto space-y-8 custom-scrollbar"
    >
      <div
        class="bg-white dark:bg-gray-900 p-2 border-b border-hair dark:border-gray-800 flex justify-between items-center"
      >
        <div>
          <nav class="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 mb-1">
            Public Safety Registry
          </nav>
          <h3 class="text-2xl font-black text-foreground dark:text-white tracking-tight uppercase">
            {{ isEditing ? 'Modify' : 'New' }} Blotter <span class="text-blue-600">Entry</span>
          </h3>
        </div>
        <button type="button" class="btn btn-ghost btn-circle" @click="closeModal">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
          >
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <!-- <h3 class="font-bold text-lg mb-4">Blotter Report Form</h3>
      <p class="text-sm text-muted-foreground">
        Please fill out the form below to create a new blotter record. Provide complete and accurate
        information for proper documentation.
      </p> -->

      <div class="max-h-[70vh] pr-2 space-y-4">
        <section
          class="grid grid-cols-1 md:grid-cols-2 gap-6 items-center bg-blue-50/50 dark:bg-blue-900/10 p-6 rounded-2xl border border-blue-100/50"
        >
          <div>
            <label class="text-[10px] font-black uppercase tracking-widest text-blue-600 mb-2 block"
              >Classification</label
            >
            <select
              v-model="blotter.blotterType"
              class="select select-bordered w-full rounded-xl font-bold border-none shadow-sm focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="" disabled selected>Select Blotter Type</option>
              <option value="Regular Blotter">Regular Blotter</option>
              <option value="VAWC">Violence Against Women and Children (VAWC)</option>
            </select>
          </div>
          <div
            class="flex items-center gap-4 bg-white dark:bg-gray-900 p-4 rounded-xl shadow-sm border border-hair"
          >
            <input
              v-model="isResident"
              type="checkbox"
              class="toggle toggle-primary"
              id="isResident"
              @change="handleCheckBoxChange"
            />
            <label for="isResident" class="text-xs font-bold text-muted-foreground uppercase leading-tight">
              Complainant is a <span class="text-blue-600">Local Resident</span>
            </label>
          </div>
        </section>
        <!-- Blotter Type -->
        <!-- <div>
          <p class="font-semibold text-sm text-foreground mb-2">Blotter Type</p>
          <select class="select" v-model="blotter.blotterType">
            <option value="" disabled selected>Select Blotter Type</option>
            <option value="Regular Blotter">Regular Blotter</option>
            <option value="VAWC">Violence Against Women and Children</option>
          </select>
        </div> -->

        <!-- Complainant Information -->
        <div class="space-y-4">
          <div class="flex items-center gap-3">
            <div
              class="h-8 w-8 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-black flex items-center justify-center font-black text-xs"
            >
              01
            </div>
            <h4 class="text-sm font-black uppercase tracking-tight">Complainant Information</h4>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              v-for="(complainant, index) in isResident
                ? blotter.complainants_resident
                : blotter.complainants"
              :key="index"
              class="relative p-6 bg-white dark:bg-gray-900 rounded-[2rem] border border-hair dark:border-gray-800 shadow-sm transition-all hover:shadow-md"
            >
              <div class="flex justify-between items-center mb-4">
                <span class="badge badge-neutral text-[9px] font-black uppercase tracking-widest"
                  >Party #{{ index + 1 }}</span
                >
                <button
                  type="button"
                  @click="isResident ? removeComplainantResident(index) : removeComplainant(index)"
                  class="text-red-400 hover:text-red-600 transition-colors"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="3"
                  >
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div class="space-y-3">
                <div v-if="isResident" class="relative">
                  <input
                    type="text"
                    v-model="complainant.searchQuery"
                    @input="onSearch(index)"
                    placeholder="Search Name..."
                    class="input input-sm input-bordered w-full rounded-xl font-bold uppercase text-[11px]"
                  />
                  <ul
                    v-if="complainant.showResults && complainant.searchResults.length"
                    class="absolute z-[100] w-full mt-2 bg-white shadow-2xl rounded-2xl border border-hair overflow-hidden"
                  >
                    <li
                      v-for="resident in complainant.searchResults"
                      :key="resident.resident_id"
                      @click="selectResident(resident, index)"
                      class="px-4 py-3 hover:bg-subtle cursor-pointer text-[10px] font-black uppercase border-b border-gray-50 last:border-none"
                    >
                      {{ resident.resident_name }}
                    </li>
                  </ul>
                </div>

                <input
                  v-else
                  type="text"
                  v-model="complainant.name"
                  placeholder="Full Name"
                  class="input input-sm input-bordered w-full rounded-xl font-bold uppercase text-[11px]"
                />

                <input
                  type="text"
                  v-model="complainant.contact"
                  placeholder="Contact No."
                  class="input input-sm input-bordered w-full rounded-xl text-[11px]"
                />
                <textarea
                  v-model="complainant.address"
                  placeholder="Residential Address"
                  class="textarea textarea-bordered w-full rounded-xl text-[11px] min-h-[60px]"
                ></textarea>
              </div>
            </div>

            <button
              type="button"
              @click="isResident ? addComplainantResident() : addComplainant()"
              class="group flex flex-col items-center justify-center p-6 border-2 border-dashed border-hair dark:border-gray-800 rounded-[2rem] hover:border-blue-400 hover:bg-subtle/50 transition-all"
            >
              <div
                class="h-10 w-10 rounded-full bg-muted group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center transition-all mb-2"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="3"
                >
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
              </div>
              <span
                class="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-blue-600"
                >Add Complainant</span
              >
            </button>
          </div>
        </div>

        <div class="space-y-4">
          <div class="flex items-center gap-3">
            <div
              class="h-8 w-8 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-black flex items-center justify-center font-black text-xs"
            >
              02
            </div>
            <h4 class="text-sm font-black uppercase tracking-tight">Respondent Information</h4>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              v-for="(respondent, index) in blotter.respondents"
              :key="index"
              class="relative p-6 bg-white dark:bg-gray-900 rounded-[2rem] border border-hair dark:border-gray-800 shadow-sm transition-all hover:shadow-md"
            >
              <div class="flex justify-between items-center mb-4">
                <span class="badge badge-accent text-[9px] font-black uppercase tracking-widest"
                  >Respondent #{{ index + 1 }}</span
                >
                <button
                  type="button"
                  @click="removeRespondentResident(index)"
                  class="text-red-400 hover:text-red-600 transition-colors"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="3"
                  >
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div class="space-y-3">
                <input
                  type="text"
                  v-model="respondent.searchQuery"
                  @input="onSearch_r(index)"
                  placeholder="Search/Type Name..."
                  class="input input-sm input-bordered w-full rounded-xl font-bold uppercase text-[11px]"
                />
                <ul
                  v-if="respondent.showResults && respondent.searchResults.length"
                  class="absolute z-[100] w-full bg-white shadow-2xl rounded-2xl border border-hair overflow-hidden"
                >
                  <li
                    v-for="resident in respondent.searchResults"
                    :key="resident.resident_id"
                    class="px-4 py-3 hover:bg-subtle cursor-pointer text-[10px] font-black uppercase border-b border-gray-50 last:border-none"
                    @click="selectResident_r(resident, index)"
                  >
                    <span
                      v-html="highlightMatch(resident.resident_name, respondent.searchQuery)"
                    ></span>
                  </li>
                </ul>

                <input
                  type="text"
                  v-model="respondent.contact"
                  placeholder="Contact No."
                  class="input input-sm input-bordered w-full rounded-xl text-[11px]"
                />
                <textarea
                  v-model="respondent.address"
                  placeholder="Residential Address"
                  class="textarea textarea-bordered w-full rounded-xl text-[11px] min-h-[60px]"
                ></textarea>
              </div>
            </div>
            <button
              type="button"
              @click="addRespondentResident"
              class="group flex flex-col items-center justify-center p-6 border-2 border-dashed border-hair rounded-[2rem] hover:border-blue-400 transition-all"
            >
              <div
                class="h-10 w-10 rounded-full bg-muted group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center transition-all mb-2"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="3"
                >
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
              </div>
              <span
                class="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-blue-600"
                >Add Respondent</span
              >
            </button>
          </div>
        </div>
        <!-- Incident Details -->

        <div class="space-y-4">
          <div class="flex items-center gap-3">
            <div
              class="h-8 w-8 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-black flex items-center justify-center font-black text-xs"
            >
              03
            </div>
            <h4 class="text-sm font-black uppercase tracking-tight">Incident Narrative</h4>
          </div>
          <div
            class="bg-white dark:bg-gray-900 p-8 rounded-3xl border border-hair dark:border-gray-800 shadow-sm space-y-6"
          >
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="form-control">
                <label class="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2"
                  >Nature of Incident</label
                >
                <input
                  type="text"
                  v-model="blotter.incident.nature_of_case"
                  placeholder="e.g., Physical Altercation"
                  class="input input-bordered rounded-xl font-bold"
                />
              </div>
              <div class="form-control">
                <label class="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2"
                  >Specific Location</label
                >
                <input
                  type="text"
                  v-model="blotter.incident.location"
                  placeholder="e.g., Zone 4, Crossing"
                  class="input input-bordered rounded-xl font-bold"
                />
              </div>
              <div class="form-control">
                <label class="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2"
                  >Date Occurred</label
                >
                <input
                  type="date"
                  v-model="blotter.incident.date"
                  class="input input-bordered rounded-xl font-bold"
                />
              </div>
              <div class="form-control">
                <label class="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2"
                  >Time Occurred</label
                >
                <input
                  type="time"
                  v-model="blotter.incident.time"
                  class="input input-bordered rounded-xl font-bold"
                />
              </div>
            </div>
            <div class="form-control">
              <label class="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2"
                >Narrative of Incident</label
              >
              <textarea
                v-model="blotter.incident.description"
                rows="5"
                placeholder="Narrative of the events..."
                class="textarea textarea-bordered rounded-2xl col-span-2 w-full font-medium leading-relaxed"
              ></textarea>
            </div>
          </div>
        </div>
        <div
          class="bg-white dark:bg-gray-900 p-8 border-t border-hair dark:border-gray-800 flex justify-end gap-4"
        >
          <button
            type="button"
            class="btn btn-ghost px-8 rounded-2xl text-xs font-black uppercase tracking-widest"
            @click="closeModal"
          >
            Close
          </button>
          <button
            type="submit"
            class="btn bg-primary hover:bg-blue-800 text-white border-none px-12 rounded-2xl shadow-xl shadow-blue-700/20 text-xs font-black uppercase tracking-widest"
          >
            {{ isEditing ? 'Save Changes' : 'Confirm & Report' }}
          </button>
        </div>
      </div>

      <!-- Actions -->
    </form>
    <!-- </div> -->
    <Snackbar ref="snackbar" />
  </dialog>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import Snackbar from '../../../../components/Snackbar.vue'
import { useResidents } from '../../../../composables/useResidents'
import { useBlotter } from '../../../../composables/useBlotter'
import { useUsers } from '../../../../composables/useUsers'

const blotterModalRef = ref(null)
const snackbar = ref(null)
const { addBlotter, updateBlotter } = useBlotter()
const { searchResident } = useResidents()
const { currentUser } = useUsers()
const isResident = ref(false)
const selectedRow = ref(null)

const isEditing = ref(false)
const editingId = ref(null)

const complainantRefs = ref([])
const respondentRefs = ref([])

const blotter = reactive({
  blotterType: '',
  complainants: [],
  complainants_resident: [],
  respondents: [],
  incident: { date: '', time: '', location: '', description: '', nature_of_case: '' },
  status: 'Pending',
  created_by_user_id: currentUser.value?.user_id
})

// 🟢 Add/Remove Functions
function addComplainantResident() {
  blotter.complainants_resident.push({
    name: '',
    contact: '',
    address: '',
    resident_id: null,
    searchQuery: '',
    searchResults: [],
    showResults: false
  })
}
function removeComplainantResident(index) {
  blotter.complainants_resident.splice(index, 1)
}
function addComplainant() {
  blotter.complainants.push({ name: '', contact: '', address: '', resident_id: null })
}
function removeComplainant(index) {
  blotter.complainants.splice(index, 1)
}

function removeRespondentResident(index) {
  blotter.respondents.splice(index, 1)
}
function addRespondentResident() {
  blotter.respondents.push({
    name: '',
    contact: '',
    address: '',
    resident_id: null,
    searchQuery: '',
    searchResults: [],
    showResults: false
  })
}

// 🟣 Search per complainant
let searchTimeout = null
function onSearch(index) {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(async () => {
    const c = blotter.complainants_resident[index]
    if (!c.searchQuery.trim()) {
      c.searchResults = []
      return
    }
    const res = await searchResident(c.searchQuery)
    c.searchResults = res?.success ? res.residents : []
    c.showResults = true
  }, 300)
}

function selectResident(resident, index) {
  const c = blotter.complainants_resident[index]
  c.name = resident.resident_name
  c.resident_id = resident.resident_id
  c.address = resident.address
  c.contact = resident.pn
  c.searchQuery = resident.resident_name
  c.showResults = false
}

// 🟣 Search per Respondent
let searchTimeout_r = null
function onSearch_r(index) {
  clearTimeout(searchTimeout_r)
  searchTimeout_r = setTimeout(async () => {
    const c = blotter.respondents[index]
    if (!c.searchQuery.trim()) {
      c.searchResults = []
      return
    }
    const res = await searchResident(c.searchQuery)
    c.searchResults = res?.success ? res.residents : []
    c.showResults = true
  }, 300)
}
function selectResident_r(resident, index) {
  const c = blotter.respondents[index]
  c.name = resident.resident_name
  c.resident_id = resident.resident_id
  c.address = resident.address
  c.contact = resident.pn
  c.searchQuery = resident.resident_name
  c.showResults = false
}

function highlightMatch(text, query) {
  if (!query) return text
  const regex = new RegExp(`(${query})`, 'gi')
  return text.replace(regex, '<span class="text-primary font-semibold">$1</span>')
}
function handleClickOutside(e) {
  blotter.complainants_resident.forEach((c, i) => {
    const el = complainantRefs.value[i]
    if (el && !el.contains(e.target)) c.showResults = false
  })
}
onMounted(() => document.addEventListener('click', handleClickOutside))
onBeforeUnmount(() => document.removeEventListener('click', handleClickOutside))

const handleCheckBoxChange = (event) => {
  console.log('Checked ', isResident.value)
  if (isResident.value === true) {
    blotter.complainants.splice(0)
    blotter.complainants = []
  }
  if (isResident.value === false) {
    blotter.complainants_resident.splice(0)
    blotter.complainants_resident = []
  }
}
// 🟢 Save blotter
async function saveBlotter() {
  if (!blotter.blotterType) {
    snackbar.value.showSnackbar('Please select a blotter type.', 'error')
    return
  }
  if (blotter.complainants.length === 0 && blotter.complainants_resident.length === 0) {
    snackbar.value.showSnackbar('At least one complainant is required.', 'error')
    return
  }

  if (blotter.respondents.length === 0) {
    snackbar.value.showSnackbar('At least one respondent is required.', 'error')
    return
  }

  if (
    blotter.incident.date === '' ||
    blotter.incident.time === '' ||
    blotter.incident.location === '' ||
    blotter.incident.description === '' ||
    blotter.incident.nature_of_case === ''
  ) {
    snackbar.value.showSnackbar('All incident details are required.', 'error')
    return
  }

  const cleanedBlotter = prepareDataForStringify(blotter)
  const jsonString = JSON.parse(JSON.stringify(cleanedBlotter, null, 4))

  try {
    if (!isEditing.value) {
      const success = await addBlotter(JSON.parse(JSON.stringify(jsonString)))
      if (success) {
        snackbar.value.showSnackbar('Blotter saved successfully.', 'success')
        setTimeout(() => {
          resetForm()
          close()
        }, 800)
      } else {
        snackbar.value.showSnackbar('Failed to save blotter. Please try again.', 'error')
      }
    } else {
      return updateExistingBlotter()
    }
  } catch (err) {
    snackbar.value.showSnackbar('An error occurred while saving the blotter.', 'error')
  }
}

function prepareDataForStringify(data) {
  const allowedKeys = ['name', 'contact', 'address', 'resident_id']

  const filterPerson = (person) => {
    const filtered = {}
    allowedKeys.forEach((key) => {
      if (person.hasOwnProperty(key)) {
        filtered[key] = person[key]
      }
    })
    return filtered
  }

  const filteredComplainants = data.complainants.map(filterPerson)
  const filteredComplainants_Resident = data.complainants_resident.map(filterPerson)
  const filteredRespondents = data.respondents.map(filterPerson)

  const finalData = {
    ...data,
    complainants_resident: filteredComplainants_Resident,
    complainants: filteredComplainants,
    respondents: filteredRespondents
  }

  return finalData
}
function resetForm() {
  blotter.blotterType = ''
  blotter.complainants = []
  blotter.complainants_resident = []
  blotter.respondents = []
  blotter.incident = { date: '', time: '', location: '', description: '', nature_of_case: '' }
  blotter.status = ''
}

function closeModal() {
  blotterModalRef.value?.close()
}

async function updateExistingBlotter() {
  const cleaned = prepareDataForStringify(blotter)
  const payload = {
    ...cleaned,
    blotter_id: editingId.value
  }

  const res = await updateBlotter(payload)
  console.log('Update blotter result: ', res)
  if (res?.success) {
    snackbar.value.showSnackbar('Blotter updated successfully.', 'success')
    setTimeout(() => {
      resetForm()
      close()
    }, 1000)
  } else {
    snackbar.value.showSnackbar('Failed to update blotter.', 'error')
  }
}

// Editing Functions
function loadForEdit(row) {
  isEditing.value = true
  editingId.value = row.blotter_id

  // --- BASIC FIELDS ---
  blotter.blotterType = row.blotter_type

  // --- COMPLAINANTS (Non-resident only in your JSON sample) ---
  blotter.complainants =
    row.complainants?.map((c) => ({
      name: c.name,
      contact: c.contact,
      address: c.address,
      resident_id: c.resident_id
    })) || []

  blotter.complainants_resident = [] // You can fill when backend adds this data

  // --- RESPONDENTS ---
  blotter.respondents =
    row.respondents?.map((r) => ({
      name: r.name,
      contact: r.contact,
      address: r.address,
      resident_id: r.resident_id,
      searchQuery: r.name || '',
      searchResults: [],
      showResults: false
    })) || []

  if (row.incident_datetime) {
    const [datePart, timePart] = row.incident_datetime.split(' ')
    blotter.incident.date = datePart
    blotter.incident.time = timePart
  }

  blotter.incident.location = row.location
  blotter.incident.description = row.description
  blotter.incident.nature_of_case = row.nature_of_complaint
}

const open = (row) => {
  if (row) {
    loadForEdit(row)
  } else {
    resetForm()
    isEditing.value = false
  }
  blotterModalRef.value.showModal()
}
const close = () => {
  blotterModalRef.value.close()
}
defineExpose({ open, close })
</script>
<style scoped>
.font-black {
  font-weight: 900 !important;
}
.custom-scrollbar::-webkit-scrollbar {
  width: 5px;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #e5e7eb;
  border-radius: 10px;
}
.select:focus,
.input:focus,
.textarea:focus {
  border: 2px solid var(--color-primary) !important;
  outline: none;
}
</style>
