<template>
  <dialog id="blotterModal" ref="blotterModalRef" class="modal backdrop-blur-md">
    <!-- <div class="modal-box max-w-4xl p-0 overflow-hidden rounded-2xl border border-white/20 shadow-2xl bg-gray-50 dark:bg-gray-950"> -->

    <form method="dialog" @submit.prevent="saveBlotter" class="modal-box max-h-[75vh] overflow-y-auto space-y-8 custom-scrollbar">
      <div
        class="bg-white dark:bg-gray-900 p-2 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center"
      >
        <div>
          <nav class="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 mb-1">
            Public Safety Registry
          </nav>
          <h3 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight uppercase">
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
      <p class="text-sm text-gray-500">
        Please fill out the form below to create a new blotter record. Provide complete and accurate
        information for proper documentation.
      </p> -->

      <div class="max-h-[70vh] overflow-y-auto pr-2 space-y-4 pt-4">
        <hr class="text-gray-200" />

        <!-- Blotter Type -->
        <div>
          <p class="font-semibold text-sm text-gray-700 mb-2">Blotter Type</p>
          <select class="select" v-model="blotter.blotterType">
            <option value="" disabled selected>Select Blotter Type</option>
            <option value="Regular Blotter">Regular Blotter</option>
            <option value="VAWC">Violence Against Women and Children</option>
          </select>
        </div>

        <!-- Complainant Information -->
        <hr class="my-4 border-gray-200" />
        <div class="space-y-4">
          <p class="font-semibold text-sm text-gray-700 mb-4">Complainant Information</p>

          <!-- Toggle for resident -->
          <div class="flex items-center space-x-2">
            <input
              v-model="isResident"
              type="checkbox"
              class="checkbox checkbox-sm checkbox-neutral"
              id="isResident"
              @change="handleCheckBoxChange"
            />
            <label for="isResident" class="label text-sm text-gray-700">
              Check this box if the complainant
              <span class="font-semibold">resides within the barangay</span>.
            </label>
          </div>

          <!-- Resident Complainants -->
          <div v-if="isResident" class="flex flex-col mb-4">
            <div
              v-for="(complainant, index) in blotter.complainants_resident"
              :key="index"
              class="mb-4 border border-gray-200 p-3 rounded-lg relative"
              ref="complainantRefs"
            >
              <p class="text-sm font-medium mb-2">Complainant {{ index + 1 }}</p>

              <!-- Search Input -->
              <input
                type="text"
                v-model="complainant.searchQuery"
                @input="onSearch(index)"
                @focus="complainant.showResults = true"
                @keydown.esc="complainant.showResults = false"
                class="input input-bordered w-full capitalize"
                placeholder="Search complainant by name"
              />

              <!-- Dropdown Results -->
              <transition name="fade-slide">
                <ul
                  v-if="complainant.showResults && complainant.searchResults.length"
                  class="bg-base-100 border border-gray-300 rounded-md mt-1 w-full shadow-md max-h-32 overflow-y-auto z-50 absolute left-0 top-full"
                >
                  <li
                    v-for="resident in complainant.searchResults"
                    :key="resident.resident_id"
                    class="p-2 hover:bg-gray-100 cursor-pointer text-sm"
                    @click="selectResident(resident, index)"
                  >
                    <span
                      v-html="highlightMatch(resident.resident_name, complainant.searchQuery)"
                    ></span>
                  </li>
                </ul>
              </transition>

              <!-- Auto-filled Inputs -->
              <div class="grid grid-cols-2 gap-4 mt-3">
                <input
                  type="text"
                  placeholder="Contact Number"
                  class="input input-bordered w-full capitalize"
                  v-model="complainant.contact"
                />
                <input
                  type="text"
                  placeholder="Address"
                  class="input input-bordered capitalize w-full col-span-2"
                  v-model="complainant.address"
                />
              </div>

              <!-- Remove -->
              <button
                type="button"
                class="btn btn-ghost btn-circle absolute top-2 right-2"
                @click="removeComplainantResident(index)"
              >
                <svg
                  class="w-4 h-4 text-gray-800"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke="currentColor"
                    stroke-linecap="round"
                    stroke-width="2"
                    d="M5 12h14"
                  />
                </svg>
              </button>
            </div>

            <!-- Add Button -->
            <button
              @click="addComplainantResident"
              type="button"
              class="btn btn-default btn-circle"
            >
              <svg
                class="w-4 h-4 text-gray-800"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M5 12h14m-7 7V5"
                />
              </svg>
            </button>
          </div>

          <!-- Non-Resident Complainants -->
          <div
            v-else
            v-for="(complainant, index) in blotter.complainants"
            :key="index"
            class="mb-4 border border-gray-200 p-3 rounded-lg relative"
          >
            <p class="text-sm font-medium mb-2">Complainant {{ index + 1 }}</p>
            <div class="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Full Name"
                class="input input-bordered w-full capitalize"
                v-model="complainant.name"
              />
              <input
                type="text"
                placeholder="Contact Number"
                class="input input-bordered w-full capitalize"
                v-model="complainant.contact"
              />
              <input
                type="text"
                placeholder="Address"
                class="input input-bordered w-full col-span-2 capitalize"
                v-model="complainant.address"
              />
            </div>

            <!-- Remove -->
            <button
              type="button"
              class="btn btn-ghost btn-circle absolute top-1 right-2"
              @click="removeComplainant(index)"
            >
              <svg
                class="w-4 h-4 text-gray-800"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path stroke="currentColor" stroke-linecap="round" stroke-width="2" d="M5 12h14" />
              </svg>
            </button>
          </div>

          <!-- Add Button for Non-Resident -->
          <div v-if="!isResident" class="flex justify-start items-center gap-2">
            <button @click="addComplainant" type="button" class="btn btn-default btn-circle">
              <svg
                class="w-4 h-4 text-gray-800"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M5 12h14m-7 7V5"
                />
              </svg>
            </button>
          </div>
        </div>
        <!-- Respondent Information -->
        <hr class="my-4 border-gray-200" />
        <div class="space-y-4">
          <p class="font-semibold text-sm text-gray-700 mb-4">Respondent Information</p>

          <div class="flex flex-col mb-4">
            <div
              v-for="(respondent, index) in blotter.respondents"
              :key="index"
              class="mb-4 border border-gray-200 p-3 rounded-lg relative"
              ref="respondentRefs"
            >
              <p class="text-sm font-medium mb-2">Respondent {{ index + 1 }}</p>

              <!-- Search Input -->
              <input
                type="text"
                v-model="respondent.searchQuery"
                @input="onSearch_r(index)"
                @focus="respondent.showResults = true"
                @keydown.esc="respondent.showResults = false"
                class="input input-bordered w-full capitalize"
                placeholder="Search respondent by name"
              />

              <!-- Dropdown Results -->
              <transition name="fade-slide">
                <ul
                  v-if="respondent.showResults && respondent.searchResults.length"
                  class="bg-base-100 border border-gray-300 rounded-md mt-1 w-full shadow-md max-h-32 overflow-y-auto z-50 absolute left-0 top-full"
                >
                  <li
                    v-for="resident in respondent.searchResults"
                    :key="resident.resident_id"
                    class="p-2 hover:bg-gray-100 cursor-pointer text-sm"
                    @click="selectResident_r(resident, index)"
                  >
                    <span
                      v-html="highlightMatch(resident.resident_name, respondent.searchQuery)"
                    ></span>
                  </li>
                </ul>
              </transition>

              <!-- Auto-filled Inputs -->
              <div class="grid grid-cols-2 gap-4 mt-3">
                <input
                  type="text"
                  placeholder="Contact Number"
                  class="input input-bordered w-full capitalize"
                  v-model="respondent.contact"
                />
                <input
                  type="text"
                  placeholder="Address"
                  class="input input-bordered w-full col-span-2 capitalize"
                  v-model="respondent.address"
                />
              </div>

              <!-- Remove -->
              <button
                type="button"
                class="btn btn-ghost btn-circle absolute top-2 right-2"
                @click="removeRespondentResident(index)"
              >
                <svg
                  class="w-4 h-4 text-gray-800"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke="currentColor"
                    stroke-linecap="round"
                    stroke-width="2"
                    d="M5 12h14"
                  />
                </svg>
              </button>
            </div>

            <!-- Add Button -->
            <button @click="addRespondentResident" type="button" class="btn btn-default btn-circle">
              <svg
                class="w-4 h-4 text-gray-800"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M5 12h14m-7 7V5"
                />
              </svg>
            </button>
          </div>
        </div>
        <!-- Incident Details -->
        <hr class="my-4 border-gray-200" />
        <div>
          <p class="font-semibold text-sm text-gray-700 mb-2">Incident Details</p>
          <div class="grid grid-cols-2 gap-4">
            <input
              type="date"
              class="input input-bordered w-full"
              v-model="blotter.incident.date"
            />
            <input
              type="time"
              class="input input-bordered w-full"
              v-model="blotter.incident.time"
            />

            <input
              type="text"
              placeholder="Nature of case"
              class="input input-bordered"
              v-model="blotter.incident.nature_of_case"
            />
            <input
              type="text"
              placeholder="Location"
              class="input input-bordered w-full col-span-2"
              v-model="blotter.incident.location"
            />
            <textarea
              placeholder="Incident Description"
              class="textarea textarea-bordered w-full col-span-2"
              rows="4"
              v-model="blotter.incident.description"
            ></textarea>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="modal-action">
        <button type="submit" class="btn btn-accent">
          {{ isEditing ? 'Update Blotter' : 'Create Report' }}
        </button>
        <button type="button" class="btn" @click="closeModal">Close</button>
      </div>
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
  created_by_user_id: currentUser.value.user_id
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
        resetForm()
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
  document.getElementById('blotterModal')?.close()
}

async function updateExistingBlotter() {
  const cleaned = prepareDataForStringify(blotter)
  const payload = {
    ...cleaned,
    blotter_id: editingId.value
  }

  const res = await updateBlotter(payload)
  console.log('Update blotter result: ', res)
  if (res) {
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
.font-black { font-weight: 900 !important; }
.custom-scrollbar::-webkit-scrollbar { width: 5px; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
.select:focus, .input:focus, .textarea:focus { border: 2px solid var(--color-primary) !important; outline: none; }
</style>