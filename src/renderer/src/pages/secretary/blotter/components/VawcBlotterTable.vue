<template>
  <div class="p-4">
    <!-- Filter Section -->
    <div class="flex flex-wrap justify-between items-end py-4 gap-3">
      <!-- Date Range -->
      <div class="flex items-end gap-3">
        <div class="flex flex-col">
          <label class="text-xs text-muted-foreground mb-1">From</label>
          <input
            type="date"
            v-model="startDate"
            class="border border-input rounded-md px-2 py-1 text-sm focus:ring focus:ring-blue-300"
          />
        </div>
        <div class="flex flex-col">
          <label class="text-xs text-muted-foreground mb-1">To</label>
          <input
            type="date"
            v-model="endDate"
            class="border border-input rounded-md px-2 py-1 text-sm focus:ring focus:ring-blue-300"
          />
        </div>
        <button
          @click="clearDateRange"
          class="h-[32px] px-3 text-sm bg-muted hover:bg-gray-200 border border-input rounded-md transition-all"
        >
          Clear
        </button>
      </div>

      <!-- Custom Search -->
      <div class="flex items-end">
        <label
          class="input flex items-center gap-2 border border-input rounded-md px-2 py-1 text-sm focus-within:ring focus-within:ring-blue-300"
        >
          <svg class="h-[1em] opacity-50" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <g
              stroke-linejoin="round"
              stroke-linecap="round"
              stroke-width="2.5"
              fill="none"
              stroke="currentColor"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.3-4.3"></path>
            </g>
          </svg>
          <input
            type="search"
            v-model="searchQuery"
            class="grow focus:outline-none"
            placeholder="Search table"
          />
          <kbd class="kbd kbd-sm">⌘</kbd>
          <kbd class="kbd kbd-sm">K</kbd>
        </label>
      </div>
    </div>

    <!-- Vue Good Table -->
    <vue-good-table
      :columns="columns"
      :rows="filteredRows"
      :pagination-options="{
        enabled: true,
        perPage: 10
      }"
      :line-numbers="true"
      compactMode
      style-class=" vgt-table striped bordered hoverable "
    >
      <template #table-row="props">
        <div v-if="props.column.field === 'actions'" class="dropdown dropdown-left dropdown-center">
          <div tabindex="0" role="button" class="btn btn-ghost btn-xs btn-circle m-1">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 12h.01M12 12h.01M18 12h.01"
              />
            </svg>
          </div>
          <ul
            tabindex="0"
            class="dropdown-content menu bg-base-100 rounded-box z-[1] w-40 p-2 shadow"
          >
            <li>
              <a @click="openModal(props.row)">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-4 w-4 text-blue-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 12H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                View
              </a>
            </li>
            <li>
              <a @click="editBlotter(props.row)">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-4 w-4 text-yellow-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15.232 5.232l3.536 3.536M4 13v7h7l9.293-9.293a1 1 0 000-1.414l-5.586-5.586a1 1 0 00-1.414 0L4 13z"
                  />
                </svg>
                Edit
              </a>
            </li>
            <li>
              <a @click="printBlotter(props.row)">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-4 w-4 text-green-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M6 9V2h12v7M6 18h12v4H6v-4zM6 14h12"
                  />
                </svg>
                Print
              </a>
            </li>
          </ul>
        </div>
        <span v-if="props.column.field === 'case_status'">
          <div
            :class="[
              'px-2 rounded-full text-xs font-semibold text-center w-max mx-auto',
              props.row.case_status === 'Closed'
                ? 'badge badge-success text-white'
                : props.row.case_status === 'Under Investigation'
                  ? 'badge badge-warning text-white'
                  : props.row.case_status === 'Reported/ New'
                    ? 'badge badge-info text-white'
                    : props.row.case_status === 'Responded'
                      ? 'badge badge-secondary text-white'
                      : props.row.case_status === 'Referred'
                        ? 'badge badge-error text-white'
                        : props.row.case_status === 'Active'
                          ? 'badge badge-neutral text-white'
                          : props.row.case_status === 'Dismissed/ Withdrawn'
                            ? 'badge badge-primary text-white'
                            : 'badge badge-accent text-white'
            ]"
          >
            {{ props.row.case_status ? props.row.case_status : 'N/A' }}
          </div>
        </span>
        <!-- Respondents -->
        <span v-else-if="props.column.field === 'respondents'" class="text-sm font-bold">
          <span v-if="Array.isArray(props.row.respondents)">
            {{ props.row.respondents.map((r) => r.name).join(', ') }}
          </span>
          <span v-else>
            {{ props.row.respondents }}
          </span>
        </span>
        <span v-else-if="props.column.field === 'complainants'" class="text-sm font-bold">
          <span v-if="Array.isArray(props.row.complainants)">
            {{ props.row.complainants.map((r) => r.name).join(', ') }}
          </span>
          <span v-else>
            {{ props.row.complainants }}
          </span>
        </span>
        <!-- Format Incident Date -->
        <span
          v-else-if="props.column.field === 'incident_datetime'"
          class="text-xs whitespace-pre-line line-clamp-2"
        >
          {{ formatDateTime(props.row.incident_datetime) }}
        </span>
        <!-- Format Hearing Date -->
        <span
          v-else-if="props.column.field === 'hearing_datetime'"
          class="text-xs whitespace-pre-line line-clamp-2"
        >
          {{ formatDateTime(props.row.hearing_datetime) }}
        </span>
        <!-- Default -->
        <span v-else class="text-sm">
          {{ props.formattedRow[props.column.field] }}
        </span>
      </template>
    </vue-good-table>

    <dialog ref="modal" class="modal">
      <div
        class="overflow-y-auto max-h-[90vh] modal-box max-w-5xl bg-gradient-to-br from-white via-base-100 to-blue-50 dark:from-base-200 dark:to-base-300 rounded-2xl shadow-2xl border border-blue-100 dark:border-base-300"
      >
        <!-- Header -->
        <div class="flex justify-between">
          <div class="flex flex-col items-start gap-1 pb-4">
            <h3 class="text-lg font-bold">View Blotter Record</h3>
            <p class="text-sm text-muted-foreground">
              Everything you need to know about this blotter record
            </p>
          </div>
          <div>
            <div class="flex justify-end items-center bg-muted h-12 rounded-xl mr-8 px-2">
              <div class="flex gap-2">
                <button
                  type="button"
                  @click="statusModal(selectedBlotter.blotter_id, 'regular blotter')"
                  class="btn btn-ghost rounded-xl"
                >
                  Set Status
                </button>
                <button
                  type="button"
                  @click="schedModal(selectedBlotter.blotter_id)"
                  class="btn btn-ghost rounded-xl"
                >
                  {{ schedDateBtn ? 'Schedule Hearing ' : 'Re-schedule Hearing' }}
                </button>
                <button
                  type="button"
                  class="btn btn-ghost rounded-xl"
                  @click="actionTakenModal(selectedBlotter.blotter_id)"
                >
                  Action Taken
                </button>
                <button
                  type="button"
                  class="btn btn-ghost rounded-xl"
                  @click="openWitnessModal(selectedBlotter)"
                >
                  Add Witness
                </button>
                <!-- <button type="button" class="btn btn-outline btn-error btn-sm rounded-xl" @click="closeModal">
                  Close
                </button> -->
                <form method="dialog">
                  <button class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</button>
                </form>
              </div>
            </div>
          </div>
        </div>

        <hr class="py-4 border-hair" />
        <!-- Content -->
        <div v-if="selectedBlotter" class="space-y-6 text-[15px] text-foreground dark:text-gray-200">
          <!-- Case Info Section -->
          <div
            class="flex flex-row justify-between items-center gap-6 bg-base-200/50 p-4 rounded-xl border border-base-300"
          >
            <div>
              <p class="font-semibold text-muted-foreground">Case No.</p>
              <p class="text-lg font-semibold text-blue-800 dark:text-blue-300">
                {{ selectedBlotter.blotter_case_no }}
              </p>
            </div>
            <div>
              <p class="font-semibold text-muted-foreground">Nature of Case</p>
              <p class="capitalize">{{ selectedBlotter.nature_of_complaint }}</p>
            </div>
            <div>
              <p class="font-semibold text-muted-foreground">Case Status</p>
              <span v-if="props.column.field === 'case_status'">
                <div
                  :class="[
                    'px-2 rounded-full text-xs font-semibold text-center w-max mx-auto',
                    props.row.case_status === 'Closed'
                      ? 'badge badge-success text-white'
                      : props.row.case_status === 'Under Investigation'
                        ? 'badge badge-warning text-white'
                        : props.row.case_status === 'Reported/ New'
                          ? 'badge badge-info text-white'
                          : props.row.case_status === 'Responded'
                            ? 'badge badge-secondary text-white'
                            : props.row.case_status === 'Referred'
                              ? 'badge badge-error text-white'
                              : props.row.case_status === 'Active'
                                ? 'badge badge-neutral text-white'
                                : props.row.case_status === 'Dismissed/ Withdrawn'
                                  ? 'badge badge-primary text-white'
                                  : 'badge badge-accent text-white'
                  ]"
                >
                  {{ props.row.case_status ? props.row.case_status : 'N/A' }}
                </div>
              </span>
            </div>
          </div>

          <!-- Complainants / Respondents -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Complainants -->
            <div>
              <p class="font-semibold text-muted-foreground mb-2">👤 Complainant(s)</p>
              <div v-if="Array.isArray(selectedBlotter.complainants)" class="space-y-3">
                <div
                  v-for="(comp, i) in selectedBlotter.complainants"
                  :key="i"
                  class="p-4 rounded-xl bg-gradient-to-r from-blue-50 via-white to-blue-50 border border-blue-100 hover:shadow-md transition-all duration-200"
                >
                  <p
                    class="font-semibold text-foreground capitalize flex items-center gap-2 text-base"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="w-4 h-4 text-primary"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M5.121 17.804A13.937 13.937 0 0112 15c2.486 0 4.81.635 6.879 1.804M12 12a5 5 0 100-10 5 5 0 000 10z"
                      />
                    </svg>
                    {{ comp.name || 'N/A' }}
                  </p>
                  <div class="mt-2 space-y-1 text-sm">
                    <p class="flex items-center gap-2 text-muted-foreground">
                      <svg
                        class="w-4 h-4 text-accent"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          d="M18.427 14.768 17.2 13.542a1.733 1.733 0 0 0-2.45 0l-.613.613a1.732 1.732 0 0 1-2.45 0l-1.838-1.84a1.735 1.735 0 0 1 0-2.452l.612-.613a1.735 1.735 0 0 0 0-2.452L9.237 5.572a1.6 1.6 0 0 0-2.45 0c-3.223 3.2-1.702 6.896 1.519 10.117 3.22 3.221 6.914 4.745 10.12 1.535a1.601 1.601 0 0 0 0-2.456Z"
                        />
                      </svg>
                      {{ comp.contact || 'No contact' }}
                    </p>
                    <p class="flex items-start gap-2 text-muted-foreground">
                      <svg
                        class="w-4 h-4 text-info"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          d="m4 12 8-8 8 8M6 10.5V19a1 1 0 0 0 1 1h3v-3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3h3a1 1 0 0 0 1-1v-8.5"
                        />
                      </svg>
                      {{ comp.address || 'No address' }}
                    </p>
                  </div>
                </div>
              </div>
              <p v-else class="italic text-muted-foreground">No complainant data.</p>
            </div>

            <!-- Respondents -->
            <div>
              <p class="font-semibold text-muted-foreground mb-2">⚖️ Respondent(s)</p>
              <div v-if="Array.isArray(selectedBlotter.respondents)" class="space-y-3">
                <div
                  v-for="(resp, i) in selectedBlotter.respondents"
                  :key="i"
                  class="p-4 rounded-xl bg-gradient-to-r from-blue-50 via-white to-blue-50 border border-blue-100 hover:shadow-md transition-all duration-200"
                >
                  <p
                    class="font-semibold text-foreground capitalize flex items-center gap-2 text-base"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="w-4 h-4 text-primary"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M5.121 17.804A13.937 13.937 0 0112 15c2.486 0 4.81.635 6.879 1.804M12 12a5 5 0 100-10 5 5 0 000 10z"
                      />
                    </svg>
                    {{ resp.name || 'N/A' }}
                  </p>
                  <div class="mt-2 space-y-1 text-sm">
                    <p class="flex items-center gap-2 text-muted-foreground">
                      <svg
                        class="w-4 h-4 text-accent"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          d="M18.427 14.768 17.2 13.542a1.733 1.733 0 0 0-2.45 0l-.613.613a1.732 1.732 0 0 1-2.45 0l-1.838-1.84a1.735 1.735 0 0 1 0-2.452l.612-.613a1.735 1.735 0 0 0 0-2.452L9.237 5.572a1.6 1.6 0 0 0-2.45 0c-3.223 3.2-1.702 6.896 1.519 10.117 3.22 3.221 6.914 4.745 10.12 1.535a1.601 1.601 0 0 0 0-2.456Z"
                        />
                      </svg>
                      {{ resp.contact || 'No contact' }}
                    </p>
                    <p class="flex items-start gap-2 text-muted-foreground">
                      <svg
                        class="w-4 h-4 text-info"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          d="m4 12 8-8 8 8M6 10.5V19a1 1 0 0 0 1 1h3v-3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3h3a1 1 0 0 0 1-1v-8.5"
                        />
                      </svg>
                      {{ resp.address || 'No address' }}
                    </p>
                  </div>
                </div>
              </div>
              <p v-else class="italic text-muted-foreground">No respondents data.</p>
            </div>
          </div>

          <!-- Description -->
          <div>
            <p class="font-semibold text-muted-foreground mb-1">Description</p>
            <div
              class="bg-base-200 text-foreground p-4 rounded-xl border border-base-300 whitespace-pre-wrap"
            >
              {{ selectedBlotter.description || 'No description provided.' }}
            </div>
          </div>

          <!-- Dates -->
          <div class="flex flex-row items-center gap-8">
            <div>
              <p class="font-semibold text-muted-foreground">Incident Date</p>
              <p class="text-sm text-foreground whitespace-nowrap">
                {{ formatDateTime(selectedBlotter.incident_datetime) }}
              </p>
            </div>
            <div>
              <p class="font-semibold text-muted-foreground">Hearing Date</p>
              <p class="text-sm text-foreground whitespace-nowrap">
                {{ formatDateTime(selectedBlotter.hearing_datetime) }}
              </p>
            </div>
          </div>
        </div>
        <!-- <div v-if="actionRec.length === 0"></div> -->
        <div class="mt-8">
          <table class="table">
            <thead>
              <tr>
                <th></th>
                <th>Action Taken</th>
                <th>Date Taken</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(action, index) in actionRec" :key="index">
                <th>{{ index + 1 }}</th>
                <td>{{ action.description }}</td>
                <td>{{ formatDateTime(action.date_taken) }}</td>
                <td @click="openEdit(action)" class="cursor-pointer">
                  <svg
                    class="w-5 h-5 text-muted-foreground dark:text-white"
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke="currentColor"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M10.779 17.779 4.36 19.918 6.5 13.5m4.279 4.279 8.364-8.643a3.027 3.027 0 0 0-2.14-5.165 3.03 3.03 0 0 0-2.14.886L6.5 13.5m4.279 4.279L6.499 13.5m2.14 2.14 6.213-6.504M12.75 7.04 17 11.28"
                    />
                  </svg>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <!-- Footer -->
        <div class="modal-actions flex items-end justify-end mt-4">
          <button class="btn btn-outline btn-error btn-sm rounded-xl" @click="closeModal">
            Close
          </button>
        </div>
      </div>
    </dialog>
  </div>
  <AddModal ref="blotterModalRef" />
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { VueGoodTable } from 'vue-good-table-next'
import 'vue-good-table-next/dist/vue-good-table-next.css'
import { useBlotter } from '../../../../composables/useBlotter'
import { useRouter } from 'vue-router'
import AddModal from './AddBlotter.vue'

const { fetchBlotterVawc, blotter } = useBlotter()

const router = useRouter()
const startDate = ref('')
const endDate = ref('')
const searchQuery = ref('')
const modal = ref(null)
const selectedBlotter = ref(null)
// Table Columns
const columns = [
  { label: 'Complainants', field: 'complainants', sortable: true },
  { label: 'Respondents', field: 'respondents', sortable: true },
  { label: 'Case Status', field: 'case_status', sortable: true },
  { label: 'Location', field: 'location', sortable: true },
  { label: 'Time of Incident', field: 'incident_datetime', sortable: true },
  { label: 'Hearing Date', field: 'hearing_datetime', sortable: true },
  { label: '', field: 'actions' }
]

// Fetch data
onMounted(async () => {
  await fetchBlotterVawc()
})

// Custom Filters
const filteredRows = computed(() => {
  let rows = blotter.value || []

  // Filter by date range
  if (startDate.value && endDate.value) {
    rows = rows.filter((r) => {
      const filed = new Date(r.incident_datetime)
      return filed >= new Date(startDate.value) && filed <= new Date(endDate.value)
    })
  }

  // Custom search
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    rows = rows.filter(
      (r) =>
        (Array.isArray(r.complainants)
          ? r.complainants.some((res) => res.name?.toLowerCase().includes(query))
          : r.complainants?.toLowerCase().includes(query)) ||
        (Array.isArray(r.respondents)
          ? r.respondents.some((res) => res.name?.toLowerCase().includes(query))
          : r.respondents?.toLowerCase().includes(query)) ||
        r.case_status?.toLowerCase().includes(query) ||
        r.location?.toLowerCase().includes(query)
    )
  }

  return rows
})
const formatDateTime = (datetime) => {
  if (!datetime) return ''

  const date = new Date(datetime)
  if (isNaN(date)) return datetime // fallback if it's not a valid date

  const formattedDate = date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

  const formattedTime = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  })

  // Return with a line break between date and time
  return `${formattedDate}\n${formattedTime}`
}

const openModal = (row) => {
  selectedBlotter.value = row
  modal.value.showModal()
}

const blotterModalRef = ref(null)
const editBlotter = (row) => {
  blotterModalRef.value?.open(row)
}

const printBlotter = (row) => {
  console.log('Printing blotter:', row)

  // Encode the data for transport via URL
  const encodedData = encodeURIComponent(JSON.stringify(row))

  // Navigate to the BlotterPrint page
  router.push({
    path: '/blotter-preview-print', // <-- must match your route name in router/index.js
    query: { data: encodedData }
  })
}

// Clear filters
const clearDateRange = () => {
  startDate.value = ''
  endDate.value = ''
}
</script>

<style scoped>
.vgt-table {
  border-radius: 10px;
  overflow: hidden;
}
</style>
