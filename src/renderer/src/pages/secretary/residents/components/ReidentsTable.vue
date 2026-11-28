<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
      <div class="flex items-center gap-4">
        <div class="flex flex-col">
          <h2 class="text-xl font-black tracking-tight text-gray-900 dark:text-white uppercase">Resident <span class="text-primary">Records</span></h2>
          <p class="text-[10px] font-black uppercase text-gray-400 tracking-widest">Barangay Population Registry</p>
        </div>
        <div class="badge bg-primary text-white border-none font-black text-[10px] px-3 py-3">
          {{ table.getFilteredRowModel().rows.length }} Residents
        </div>
      </div>

      <div class="flex items-center gap-3">
        <div class="relative">
          <input 
            type="text" 
            v-model="searchQuery" 
            placeholder="Search registry..." 
            class="input input-sm input-bordered w-64 rounded-xl pl-10 text-[11px] font-bold uppercase border-gray-100 bg-gray-50 focus:bg-white transition-all"
          />
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
        </div>

        <div class="dropdown dropdown-end">
          <div tabindex="0" role="button" class="btn btn-ghost btn-sm rounded-xl border-gray-100 bg-gray-50 text-[10px] font-black uppercase tracking-widest">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
            Columns
          </div>
          <ul tabindex="0" class="dropdown-content menu p-4 shadow-2xl bg-base-100 rounded-[1.5rem] w-64 border border-gray-100 z-[100] mt-2">
            <li class="menu-title text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 mb-2">Display Preferences</li>
            <li v-for="column in table.getAllLeafColumns().filter(c => c.id !== 'actions')" :key="column.id">
              <label class="flex items-center gap-3 cursor-pointer py-2 hover:bg-blue-50 rounded-xl transition-colors">
                <input 
                  type="checkbox" 
                  :checked="column.getIsVisible()" 
                  @change="column.getToggleVisibilityHandler()($event)"
                  class="checkbox checkbox-primary checkbox-xs rounded-md" 
                />
                <span class="text-[10px] font-black uppercase text-gray-600">{{ column.columnDef.header }}</span>
              </label>
            </li>
          </ul>
        </div>

        <button class="btn btn-sm h-10 bg-primary border-none text-white rounded-xl shadow-lg shadow-blue-700/20 hover:bg-blue-800 px-6">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="white" stroke-width="4">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          <span class="text-[10px] font-black uppercase tracking-widest">Add Resident</span>
        </button>
      </div>
    </div>

    <div class="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div class="overflow-x-auto max-h-[70vh] custom-scrollbar">
        <table class="table table-zebra w-full border-separate border-spacing-0">
          <thead class="sticky top-0 z-20 bg-white">
            <tr v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
              <th v-for="header in headerGroup.headers" :key="header.id" 
                  class="bg-gray-50/50 py-6 px-6 text-[10px] font-black uppercase tracking-[0.15em] text-gray-400 border-b border-gray-100">
                <div v-if="!header.isPlaceholder" 
                     :class="header.column.getCanSort() ? 'cursor-pointer select-none flex items-center gap-2 hover:text-primary' : ''"
                     @click="header.column.getToggleSortingHandler()?.($event)">
                  <flex-render :render="header.column.columnDef.header" :props="header.getContext()" />
                  <span v-if="header.column.getIsSorted() === 'asc'" class="text-primary">↑</span>
                  <span v-else-if="header.column.getIsSorted() === 'desc'" class="text-primary">↓</span>
                </div>
              </th>
            </tr>
          </thead>
          
          <tbody class="divide-y divide-gray-50">
            <tr v-for="row in table.getRowModel().rows" :key="row.id" class="hover:bg-blue-50/20 transition-colors">
              <td v-for="cell in row.getVisibleCells()" :key="cell.id" class="py-4 px-6">
                <flex-render :render="cell.column.columnDef.cell" :props="cell.getContext()" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex items-center justify-between p-6 bg-gray-50/30 border-t border-gray-100">
        <span class="text-[10px] font-black uppercase text-gray-400 tracking-widest">
          Page {{ table.getState().pagination.pageIndex + 1 }} of {{ table.getPageCount() }}
        </span>
        <div class="join shadow-sm border border-gray-100 rounded-xl overflow-hidden">
          <button class="join-item btn btn-xs bg-white font-black text-[9px] hover:bg-primary hover:text-white border-none px-4" 
                  :disabled="!table.getCanPreviousPage()" @click="table.previousPage()">PREV</button>
          <button class="join-item btn btn-xs bg-white font-black text-[9px] hover:bg-primary hover:text-white border-none px-4" 
                  :disabled="!table.getCanNextPage()" @click="table.nextPage()">NEXT</button>
        </div>
      </div>
    </div>

    <RemarksModal ref="remarksModalRef" @remarks-saved="fetchResidents" />
    <MoreDialog ref="moreDialogRef" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, h } from 'vue'
import { useRouter } from 'vue-router'
import { useResidents } from '../../../../composables/useResidents'
import RemarksModal from './RemarksModal.vue'
import MoreDialog from './MoreDialog.vue'

// TanStack Core
import { 
  useVueTable, getCoreRowModel, getPaginationRowModel, 
  getSortedRowModel, getFilteredRowModel, FlexRender, createColumnHelper 
} from '@tanstack/vue-table'

const { fetchResidents } = useResidents()
const router = useRouter()
const moreDialogRef = ref(null)
const remarksModalRef = ref(null)
const searchQuery = ref('')
const sorting = ref([{ id: 'resident_name', desc: false }])
const columnVisibility = ref({}) // Tracks which columns are hidden

const props = defineProps({
  residents: { type: Array, default: () => [] }
})

/** * 1. DATA PRE-PROCESSING 
 * Calculates age locally before passing to the table
 */
const processedResidents = computed(() => {
  return props.residents.map(r => {
    let age = 'N/A'
    if (r.dob) {
      const birth = new Date(r.dob)
      age = new Date().getFullYear() - birth.getFullYear()
      const m = new Date().getMonth() - birth.getMonth()
      if (m < 0 || (m === 0 && new Date().getDate() < birth.getDate())) age--
    }
    return { ...r, age }
  })
})

/** * 2. COLUMN DEFINITIONS 
 */
const columnHelper = createColumnHelper()

const columns = [
  columnHelper.accessor('resident_name', {
    header: 'Resident Name',
    cell: info => h('div', { class: 'flex items-center gap-3' }, [
      h('div', { class: 'h-8 w-8 rounded-lg bg-blue-50 text-primary flex items-center justify-center font-black text-xs uppercase' }, 
        info.getValue().charAt(0)),
      h('span', { class: 'font-black text-gray-900 uppercase text-[11px] tracking-tight' }, info.getValue())
    ])
  }),
  columnHelper.accessor('residency_status', {
    header: 'Status',
    cell: info => {
      const status = info.getValue()
      const colors = {
        'Permanent': 'bg-emerald-50 text-emerald-600',
        'Temporary': 'bg-blue-50 text-blue-600',
        'Boarder': 'bg-amber-50 text-amber-600',
        'Tenant': 'bg-indigo-50 text-indigo-600'
      }
      return h('span', { 
        class: `px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${colors[status] || 'bg-gray-50 text-gray-400'}` 
      }, status)
    }
  }),
  columnHelper.accessor('gender', { header: 'Gender' }),
  columnHelper.accessor('age', { header: 'Age' }),
  columnHelper.accessor('marital_status', { header: 'Civil Status' }),
  columnHelper.accessor('sitio', { header: 'Sitio' }),
  columnHelper.accessor('tags', {
    header: 'Remarks',
    cell: info => info.getValue() 
      ? h('span', { class: 'text-[9px] font-black text-red-500 bg-red-50 px-2 py-1 rounded-md uppercase' }, info.getValue())
      : h('span', { class: 'text-gray-300 text-[9px] italic' }, 'No Remarks')
  }),
  columnHelper.display({
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => h('div', { class: 'dropdown dropdown-left' }, [
      h('button', { tabindex: 0, class: 'btn btn-ghost btn-xs btn-circle hover:bg-gray-100' }, [
        h('svg', { width: '16', height: '16', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '3' }, [
          h('circle', { cx: '12', cy: '12', r: '1' }), h('circle', { cx: '19', cy: '12', r: '1' }), h('circle', { cx: '5', cy: '12', r: '1' })
        ])
      ]),
      h('ul', { tabindex: 0, class: 'dropdown-content menu p-2 shadow-2xl bg-base-100 rounded-2xl w-48 border border-gray-100 z-50' }, [
        h('li', {}, h('a', { onClick: () => viewRow(row.original), class: 'text-[10px] font-black uppercase' }, 'View Profile')),
        h('li', {}, h('a', { onClick: () => editRow(row.original), class: 'text-[10px] font-black uppercase text-blue-600' }, 'Edit Record')),
        h('div', { class: 'divider my-0' }),
        h('li', {}, h('a', { onClick: () => setRemarks(row.original.resident_id), class: 'text-[10px] font-black uppercase text-amber-600' }, 'Set Remarks')),
        h('li', {}, h('a', { onClick: () => moreDialogRef.value.open(row.original), class: 'text-[10px] font-black uppercase text-gray-600' }, 'Issue Certificate'))
      ])
    ])
  })
]

/** * 3. TABLE INSTANCE 
 */
const table = useVueTable({
  get data() { return processedResidents.value },
  columns,
  state: {
    get sorting() { return sorting.value },
    get globalFilter() { return searchQuery.value },
    get columnVisibility() { return columnVisibility.value }
  },
  onSortingChange: updater => {
    sorting.value = typeof updater === 'function' ? updater(sorting.value) : updater
  },
  onColumnVisibilityChange: updater => {
    columnVisibility.value = typeof updater === 'function' ? updater(columnVisibility.value) : updater
  },
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  getPaginationRowModel: getPaginationRowModel(),
  globalFilterFn: 'includesString',
})

// REUSE YOUR EXISTING FUNCTIONS
onMounted(async () => { await fetchResidents() })
const viewRow = (row) => router.push({ path: '/view-resident', query: { data: encodeURIComponent(JSON.stringify(row)) } })
const setRemarks = (id) => remarksModalRef.value.open(id)
const editRow = (row) => console.log('Edit:', row)
</script>

<style scoped>
.font-black { font-weight: 900 !important; }
.custom-scrollbar::-webkit-scrollbar { width: 5px; height: 5px; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
thead th { box-shadow: inset 0 -1px 0 #f3f4f6; }
</style>