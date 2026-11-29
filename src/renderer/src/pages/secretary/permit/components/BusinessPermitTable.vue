<template>
  <div class="flex flex-wrap justify-between items-end py-4 gap-3">
    <div class="flex items-end gap-3">
      <div class="flex flex-col">
        <label class="text-xs text-muted-foreground mb-1">From</label>
        <input type="date" v-model="startDate" class="rounded-md px-2 input input-sm text-sm" />
      </div>
      <div class="flex flex-col">
        <label class="text-xs text-muted-foreground mb-1">To</label>
        <input type="date" v-model="endDate" class="rounded-md px-2 input input-sm text-sm" />
      </div>
      <button @click="clearDateRange" class="rounded-md btn btn-sm btn-neutral btn-outline">
        Clear
      </button>
    </div>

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

  <vue-good-table
    max-height="60vh"
    :line-numbers="true"
    styleClass="vgt-table bordered striped condensed"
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
      <span v-if="props.column.field === 'owner_name'" class="capitalize text-sm font-semibold">
        {{ props.row.owner_name }}
      </span>
      <span v-else-if="props.column.field === 'business_name'" class="capitalize text-sm">
        {{ props.row.business_name }}
      </span>
      <span v-else-if="props.column.field === 'business_type'" class="capitalize text-sm">
        {{ props.row.business_type }}
      </span>
      <span v-else-if="props.column.field === 'status'">
        <span
          :class="[
            'px-2 py-1 rounded-full text-xs font-semibold',
            props.row.status?.toLowerCase() === 'active'
              ? 'bg-green-100 text-green-700'
              : 'bg-red-100 text-foreground'
          ]"
        >
          {{ props.row.status.charAt(0).toUpperCase() + props.row.status.slice(1).toLowerCase() }}
        </span>
      </span>

      <!-- Actions column -->
      <template v-else-if="props.column.field === 'actions'">
        <div class="dropdown dropdown-left dropdown-center">
          <div tabindex="0" role="button" class="rounded-full hover:bg-gray-200 cursor-pointer">
            <svg
              class="w-6 h-6 text-foreground dark:text-white"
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
            class="dropdown-content menu bg-base-100 rounded-box z-[9999] w-40 p-2 shadow border-1 border-hair"
          >
            <li><a @click="$emit('edit', props.row)">Edit</a></li>
            <hr class="my-1 border-input" />
            <li><a @click="openDeleteModal(props.row.business_permit_id)">Delete</a></li>
            <li><a @click="gotoPrintPreview(props.row)">Preview</a></li>
          </ul>
        </div>
      </template>

      <!-- Other columns -->
      <span v-else>
        {{ props.formattedRow[props.column.field] }}
      </span>
    </template>
  </vue-good-table>
  <ConfirmDelete
    ref="confirmModal"
    title="Delete Permit"
    message="Are you sure you want to delete this issued permit. This cannot be undone."
    confirmText="Yes, Delete!"
    @confirm="handleDelete"
  />
  <SnackBar ref="snackbar" />
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { VueGoodTable } from 'vue-good-table-next'
import { usePermit } from '../../../../composables/usePermit'
import { useUsers } from '../../../../composables/useUsers'
import { useRouter } from 'vue-router'
import ConfirmDelete from '../../../../components/ConfirmDelete.vue'
import SnackBar from '../../../../components/SnackBar.vue'

const { fetchPermit, permit, deletePermit } = usePermit()
const { currentUser } = useUsers()

const snackbar = ref(null)
const router = useRouter()
const startDate = ref('')
const endDate = ref('')
const searchQuery = ref('')
const selectedId = ref(null)
const confirmModal = ref(null)

const openDeleteModal = (id) => {
  selectedId.value = id
  confirmModal.value.open(id)
}

const handleDelete = async ({ done }) => {
  try {
    const res = await deletePermit(currentUser.value?.user_id, selectedId.value)
    console.log('Res ', res)
    if (res.success) {
      snackbar.value.showSnackbar(`Permit issued was deleted!`, 'success')

      await fetchPermit()
    } else {
      snackbar.value.showSnackbar(`Something wrong with this action!`, 'error')
    }
  } finally {
    done()
  }
}

// Table columns
const columns = [
  {
    label: 'Owner Name',
    field: 'owner_name',
    sortable: true
  },
  {
    label: 'Business Name',
    field: 'business_name',
    sortable: true
  },
  {
    label: 'Type of Business',
    field: 'business_type'
  },
  {
    label: 'Status',
    field: 'status'
  },
  {
    label: 'Validity',
    field: 'validity_date',
    sortable: true
  },
  { label: 'Date Issued', field: 'date_issued', sortable: true },
  { label: 'Actions', field: 'actions' }
]

const filteredRows = computed(() => {
  return permit.value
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

const props = defineProps({
  permits: {
    type: Array,
    required: true,
    default: () => []
  }
})

defineEmits(['edit'])

onMounted(async () => {
  await fetchPermit()
})

function gotoPrintPreview(row) {
  if (row) {
    const data = {
      ...row
    }

    router.push({
      path: '/permit-preview-print',
      query: { data: encodeURIComponent(JSON.stringify(data)) }
    })
  }
}
</script>
<style scoped>
table {
  overflow-y: visible !important;
}
</style>
