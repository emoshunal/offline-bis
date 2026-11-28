<template>
  <div class="space-y-4 p-4">
    <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-white dark:bg-white/[0.03] p-4 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
      <div class="flex items-center gap-4">
        <h2 class="text-xl font-black tracking-tight text-gray-900 dark:text-white uppercase">Resident Records</h2>
        <div class="badge badge-primary font-bold">{{ rows.length }} Total</div>
      </div>

      <div class="flex items-center gap-2">
        <div class="dropdown dropdown-end">
          <div tabindex="0" role="button" class="btn btn-ghost btn-sm border-gray-200 dark:border-gray-700">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
            Columns
          </div>
          <ul tabindex="0" class="dropdown-content menu p-4 shadow-xl bg-base-100 rounded-2xl w-56 border border-gray-100 dark:border-gray-800 z-[100]">
            <li class="menu-title text-[10px] font-black uppercase tracking-widest text-gray-400">Toggle Visibility</li>
            <li v-for="col in columns.filter(c => c.field !== 'actions')" :key="col.field">
              <label class="flex items-center gap-3 cursor-pointer py-2">
                <input type="checkbox" v-model="visibleColumnFields" :value="col.field" class="checkbox checkbox-primary checkbox-sm" />
                <span class="text-sm font-medium">{{ col.label }}</span>
              </label>
            </li>
          </ul>
        </div>

        <button class="btn btn-primary bg-primary border-none text-white shadow-lg shadow-blue-700/20 hover:bg-blue-800">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          Add Resident
        </button>
      </div>
    </div>

    <div class="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900">
      <vue-good-table
        :columns="visibleColumns"
        :rows="rows"
        max-height="70vh"
        styleClass="vgt-table"
        :search-options="{ enabled: true, placeholder: 'Quick search residents...' }"
        :pagination-options="{
          enabled: true,
          perPage: 10,
          position: 'bottom',
          dropdownAllowAll: false,
          styleClass: 'vgt-pagination'
        }"
      >
        <template #table-row="props">
          <div v-if="props.column.field === 'resident_name'" class="flex items-center gap-3">
            <div class="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-black text-xs dark:bg-blue-900/30">
              {{ props.row.resident_name.charAt(0) }}
            </div>
            <span class="font-black text-gray-900 dark:text-white uppercase text-xs tracking-tight">
              {{ props.row.resident_name }}
            </span>
          </div>

          <div v-else-if="props.column.field === 'residency_status'">
             <span :class="getStatusClass(props.row.residency_status)">
               {{ props.row.residency_status }}
             </span>
          </div>

          <div v-else-if="props.column.field === 'tags'">
            <span v-if="props.row.tags" class="text-[10px] font-bold text-red-500 bg-red-50 px-2 py-1 rounded-md dark:bg-red-950/30">
              {{ props.row.tags }}
            </span>
            <span v-else class="text-gray-300 text-[10px] italic">No remarks</span>
          </div>

          <div v-else-if="props.column.field === 'actions'" class="flex justify-end">
            <div class="dropdown dropdown-left">
              <button tabindex="0" class="btn btn-ghost btn-xs btn-circle">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>
              </button>
              <ul tabindex="0" class="dropdown-content menu p-2 shadow-2xl bg-base-100 rounded-xl w-44 border border-gray-100 dark:border-gray-800 z-[50]">
                <li><a @click="viewRow(props.row)" class="text-xs font-bold"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg> View Profile</a></li>
                <li><a @click="editRow(props.row)" class="text-xs font-bold text-blue-600"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg> Edit Data</a></li>
                <div class="divider my-0"></div>
                <li><a @click="setRemarks(props.row.resident_id)" class="text-xs font-bold text-amber-600">Set Remarks</a></li>
              </ul>
            </div>
          </div>

          <span v-else class="text-sm font-medium text-gray-600 dark:text-gray-400">
            {{ props.formattedRow[props.column.field] }}
          </span>
        </template>
      </vue-good-table>
    </div>

    <RemarksModal ref="remarksModalRef" @remarks-saved="fetchResidents" />
    <MoreDialog ref="moreDialogRef" />
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { VueGoodTable } from 'vue-good-table-next'
import RemarksModal from './RemarksModal.vue'
import MoreDialog from './MoreDialog.vue'
import { useRouter } from 'vue-router'
import { useResidents } from '../../../../composables/useResidents'

const { fetchResidents } = useResidents()
const remarksModalRef = ref(null)
const moreDialogRef = ref(null)
const totalFilteredRows = ref(0)
const router = useRouter()
const props = defineProps({
  residents: { type: Array, required: true }
})

/* ---------------------------
   Columns (your existing columns)
   --------------------------- */
const columns = [
  {
    label: 'Full Name',
    field: 'resident_name',
    sortable: true,
    filterOptions: {
      enabled: true,
      placeholder: 'Search Name...'
    }
  },
  {
    label: 'Residency Status',
    field: 'residency_status',
    sortable: true,
    filterOptions: {
      enabled: true,
      placeholder: 'Select Status...',
      filterValue: '',
      filterDropdownItems: [
        { text: 'All', value: '' },
        { text: 'Permanent', value: 'Permanent' },
        { text: 'Temporary', value: 'Temporary' },
        { text: 'Boarder', value: 'Boarder' },
        { text: 'Tenant', value: 'Tenant' },
        { text: 'Informal Settler', value: 'Informal Settler' },
        { text: 'Deceased', value: 'Deceased' },
        { text: 'Moved Out', value: 'Moved Out' },
        { text: 'Other', value: 'Other' }
      ],
      filterDropdown: true
    },
    formatter: (value) => {
      if (value === 'Permanent') {
        return `<div class="badge badge-soft badge-success text-xs flex items-center gap-1">${value}</div>`
      } else if (value === 'Temporary') {
        return `<div class="badge badge-soft badge-info text-xs flex items-center gap-1">${value}</div>`
      } else if (value === 'Boarder') {
        return `<div class="badge badge-soft badge-warning text-xs flex items-center gap-1">${value}</div>`
      } else if (value === 'Tenant') {
        return `<div class="badge badge-soft badge-primary text-xs flex items-center gap-1">${value}</div>`
      } else if (value === 'Informal Settler') {
        return `<div class="badge badge-soft badge-error flex text-xs items-center gap-1">${value}</div>`
      } else {
        return `<div class="badge badge-soft badge-ghost flex text-xs items-center gap-1">${value}</div>`
      }
    }
  },
  {
    label: 'Gender',
    field: 'gender',
    sortable: true,
    filterOptions: {
      enabled: true,
      placeholder: 'Select Gender...',
      filterValue: '',
      filterDropdownItems: ['Male', 'Female'],
      filterDropdown: true
    }
  },
  {
    label: 'Age',
    field: 'age',
    sortable: true,
    filterOptions: { enabled: true, placeholder: 'Search Age...' }
  },
  {
    label: 'Civil Status',
    field: 'marital_status',
    sortable: true,
    filterOptions: {
      enabled: true,
      placeholder: 'Select Status...',
      filterValue: '',
      filterDropdownItems: ['Single', 'Married', 'Widowed', 'Separated'],
      filterDropdown: true
    }
  },
  {
    label: 'Sitio',
    field: 'sitio',
    sortable: true,
    filterOptions: { enabled: true, placeholder: 'Search Sitio...' }
  },
  {
    label: 'Remarks',
    field: 'tags',
    sortable: true,
    filterOptions: {
      enabled: true,
      placeholder: 'Filter Remarks...',
      filterDropdown: true,
      filterDropdownItems: [
        { text: 'All', value: '' },
        { text: 'Has Remarks', value: 'HAS_REMARKS' },
        { text: 'No Remarks', value: 'NO_REMARKS' }
      ],
      filterFn: (rowValue, filterValue) => {
        if (!filterValue) return true
        const normalized = (rowValue ?? '').toString().trim().toLowerCase()
        const hasRemarks = normalized !== '' && normalized !== 'null' && normalized !== 'undefined'
        if (filterValue === 'HAS_REMARKS') return hasRemarks
        if (filterValue === 'NO_REMARKS') return !hasRemarks
        return true
      }
    }
  },
  {
    label: 'Actions',
    field: 'actions',
    sortable: false
  }
]

/* ---------------------------
   computed rows (use this in table)
   --------------------------- */
const rows = computed(() =>
  (props.residents || []).map((r, index) => {
    const birthDate = r.dob ? new Date(r.dob) : null
    let age = ''
    if (birthDate && !isNaN(birthDate)) {
      age = new Date().getFullYear() - birthDate.getFullYear()
      const monthDiff = new Date().getMonth() - birthDate.getMonth()
      if (monthDiff < 0 || (monthDiff === 0 && new Date().getDate() < birthDate.getDate())) {
        age--
      }
    }
    return { ...r, age, index: index + 1 }
  })
)

/* ---------------------------
   Column visibility state
   --------------------------- */
const visibleColumnFields = ref(columns.map((c) => c.field))

const visibleColumns = computed(() => {
  const filtered = columns.filter((col) => visibleColumnFields.value.includes(col.field))
  // if user accidentally unchecks all columns, show all columns instead to avoid empty table
  return filtered.length ? filtered : columns
})

/* ---------------------------
   handle rows change (optional)
   --------------------------- */
const handleRowsChange = (params) => {
  // vue-good-table passes { currentRows } or similar; be defensive
  if (params && Array.isArray(params.currentRows)) {
    totalFilteredRows.value = params.currentRows.length
  } else if (Array.isArray(params)) {
    totalFilteredRows.value = params.length
  } else {
    totalFilteredRows.value = 0
  }
}

onMounted(async () => {
  await fetchResidents()
})
function editRow(row) {
  console.log('Edit clicked:', row.resident_name)
  // open edit modal, etc.
}

function deleteRow(row) {
  console.log('Delete clicked:', row)
  // confirm then remove row, etc.
}
const getStatusClass = (status) => {
  const base = "badge badge-sm font-bold uppercase text-[9px] tracking-widest ";
  switch (status) {
    case 'Permanent': return base + "badge-success bg-emerald-500/10 text-emerald-600 border-none";
    case 'Temporary': return base + "badge-info bg-blue-500/10 text-blue-600 border-none";
    case 'Boarder': return base + "badge-warning bg-amber-500/10 text-amber-600 border-none";
    case 'Tenant': return base + "badge-primary bg-indigo-500/10 text-indigo-600 border-none";
    default: return base + "badge-ghost opacity-50";
  }
}
function viewRow(row) {
  console.log('View clicked:', row)
  router.push({
    path: '/view-resident',
    query: { data: encodeURIComponent(JSON.stringify(row)) }
  })
}

const setRemarks = (row) => {
  remarksModalRef.value.open(row)
}

const moreDialog = (row) => {
  moreDialogRef.value.open(row)
  console.log(row)
}
</script>

<style scoped>
.vgt-table {
  border: none !important;
  background-color: transparent !important;
}
.vgt-table thead th {
  background: #f8fafc !important; /* light gray-50 */
  color: #64748b !important; /* slate-500 */
  font-size: 10px !important;
  font-weight: 900 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.05em !important;
  padding: 1rem !important;
  border: none !important;
}
.dark .vgt-table thead th {
  background: rgba(255,255,255,0.02) !important;
  color: #94a3b8 !important;
}
.vgt-table tr {
  border-bottom: 1px solid #f1f5f9 !important;
}
.dark .vgt-table tr {
  border-bottom: 1px solid #1e293b !important;
}
.vgt-table td {
  padding: 1rem !important;
  vertical-align: middle !important;
  border: none !important;
}
.vgt-input, .vgt-select {
  border-radius: 0.75rem !important;
  font-size: 0.75rem !important;
  font-weight: 600 !important;
}
</style>
