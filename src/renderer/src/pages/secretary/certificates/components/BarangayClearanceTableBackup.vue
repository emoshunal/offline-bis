<template>
  <div
    class="flex flex-col lg:flex-row justify-between items-center p-6 gap-4 border-b border-gray-50"
  >
    <div class="flex items-center gap-2 bg-gray-50 p-1.5 rounded-2xl border border-gray-100">
      <div class="flex items-center px-3 gap-2">
        <span class="text-[10px] font-black uppercase text-gray-400">From</span>
        <input
          type="date"
          v-model="startDate"
          class="bg-transparent text-xs font-bold focus:outline-none"
        />
      </div>
      <div class="h-4 w-[1px] bg-gray-200"></div>
      <div class="flex items-center px-3 gap-2">
        <span class="text-[10px] font-black uppercase text-gray-400">To</span>
        <input
          type="date"
          v-model="endDate"
          class="bg-transparent text-xs font-bold focus:outline-none"
        />
      </div>
      <button
        v-if="startDate || endDate"
        @click="clearDateRange"
        class="btn btn-ghost btn-sm font-black text-red-500 hover:bg-red-50 rounded-xl"
      >
        Clear
      </button>
    </div>

    <div class="relative w-full lg:w-72">
      <div class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="3"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      </div>
      <input
        type="search"
        v-model="searchQuery"
        placeholder="Search registry..."
        class="input input-bordered w-full pl-12 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-blue-600/20 text-sm font-medium"
      />
      <div
        class="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1 pointer-events-none opacity-30"
      >
        <kbd class="kbd kbd-xs">⌘</kbd>
        <kbd class="kbd kbd-xs">K</kbd>
      </div>
    </div>
  </div>
  <div class="p-2">
    <vue-good-table
      max-height="65vh"
      :line-numbers="true"
      styleClass="vgt-table custom-vgt"
      :columns="columns"
      :rows="filteredRows"
      :pagination-options="{
        enabled: true,
        perPage: 10,
        rowsPerPageLabel: 'Records per page',
        perPageDropdown: [10, 20, 50, 100, 200],
        dropdownAllowAll: true,
        infoFn: (params) =>
          `Showing ${params.firstRecordOnPage} to ${params.lastRecordOnPage} of page ${params.currentPage}`
      }"
      class="rounded-lg"
    >
      <template #table-row="props">
        <!-- Actions column -->
        <template v-if="props.column.field === 'actions'">
          <div class="dropdown dropdown-left dropdown-center">
            <div tabindex="0" role="button" class="rounded-full hover:bg-gray-200 cursor-pointer">
              <svg
                class="w-6 h-6 text-gray-800 dark:text-white"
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
                  stroke-width="2"
                  d="M6 12h.01m6 0h.01m5.99 0h.01"
                />
              </svg>
            </div>
            <ul
              tabindex="0"
              class="dropdown-content menu bg-base-100 rounded-box z-[9999] w-40 p-2 shadow border-1 border-gray-200"
            >
              <li><a @click="editModal(props.row)">Edit</a></li>
              <hr class="my-1 border-gray-300" />
              <li><a @click="gotoPrintPreview(props.row)">Preview</a></li>
            </ul>
          </div>
        </template>
        <span v-else-if="props.column.field === 'resident_name'" class="capitalize">
          {{ props.row.resident_name }}
        </span>
        <template v-else>
          <span
            v-html="
              props.column.formatter
                ? props.column.formatter(props.row[props.column.field], props.row)
                : props.row[props.column.field]
            "
          ></span>
        </template>
      </template>
    </vue-good-table>
  </div>
  <EditModal ref="modalRef" />
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import EditModal from './EditModal.vue'
import { VueGoodTable } from 'vue-good-table-next'
import { useCertifications } from '../../../../composables/useCertifications'
import { useRouter } from 'vue-router'

const { fetchCerts, certs } = useCertifications()

const modalRef = ref(null)
const router = useRouter()
const startDate = ref('')
const endDate = ref('')
const searchQuery = ref('')
const selectedDocument = ref('Barangay Clearance')
function editModal(row) {
  modalRef.value.open(row, selectedDocument.value)
}

// Table columns
const columns = [
  {
    label: 'Full Name',
    field: 'resident_name',
    sortable: true,
    filterOptions: { enabled: true, placeholder: 'Search Name...' }
  },

  {
    label: 'Purpose',
    field: 'purpose',
    sortable: true,
    filterOptions: { enabled: true, placeholder: 'Search Purpose...' }
  },
  { label: 'Date Issued', field: 'date_issued', sortable: true },
  { label: 'Actions', field: 'actions' }
]

const filteredRows = computed(() => {
  return certs.value
    .filter((row) => {
      // Filter by date range
      if (!startDate.value && !endDate.value) return true
      const rowDate = new Date(row.date_issued).toISOString().split('T')[0]
      if (startDate.value && !endDate.value) return rowDate >= startDate.value
      if (!startDate.value && endDate.value) return rowDate <= endDate.value
      return rowDate >= startDate.value && rowDate <= endDate.value
    })
    .filter((row) => {
      if (!searchQuery.value) return true
      const query = searchQuery.value.toLowerCase()
      return Object.values(row).some((val) => String(val).toLowerCase().includes(query))
    })
    .map((row, index) => ({
      ...row,
      index: index + 1
    }))
})
const clearDateRange = () => {
  startDate.value = ''
  endDate.value = ''
}

onMounted(async () => {
  await fetchCerts('Barangay Clearance')
})

function gotoPrintPreview(row) {
  if (row) {
    const data = {
      ...row
    }

    router.push({
      path: '/certificate-preview-print',
      query: { data: encodeURIComponent(JSON.stringify(data)) }
    })
  }
}
</script>
<style>
/* Modernizing Vue Good Table */
.custom-vgt {
  border: none !important;
}
.custom-vgt thead th {
  color: #585b5f !important;
  font-size: 12px !important;
  font-weight: 900 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.1em !important;
  padding: 12px 1rem !important;
}
.custom-vgt tbody td {
  border: 1px solid #f2f4f5 !important;
  vertical-align: middle !important;
  font-size: 15px !important;
}
.custom-vgt tr:hover {
  background-color: #f0f0f1 !important;
}
</style>
