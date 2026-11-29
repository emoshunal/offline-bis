<template>
  <div class="flex flex-col lg:flex-row justify-between items-center p-6 gap-4 border-b border-hair bg-white ">
    <div class="flex items-center gap-2 bg-muted p-1.5 border border-hair">
      <div class="flex items-center px-3 gap-2">
        <span class="text-[10px] font-black uppercase text-muted-foreground">From</span>
        <input type="date" v-model="startDate" class="bg-transparent text-xs font-bold focus:outline-none" />
      </div>
      <div class="h-4 w-[1px] bg-gray-200"></div>
      <div class="flex items-center px-3 gap-2">
        <span class="text-[10px] font-black uppercase text-muted-foreground">To</span>
        <input type="date" v-model="endDate" class="bg-transparent text-xs font-bold focus:outline-none" />
      </div>
      <button v-if="startDate || endDate" @click="clearDateRange" class="btn btn-ghost btn-xs font-black text-red-500 hover:bg-red-50 rounded-lg">
        Clear
      </button>
    </div>

    <div class="relative w-full lg:w-72">
      <div class="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
        </svg>
      </div>
      <input type="search" v-model="searchQuery" placeholder="Search registry..." class="input input-bordered w-full pl-12 rounded-2xl bg-muted border focus:ring-1 focus:ring-gray-600/20 text-sm font-medium" />
    </div>
  </div>

  <div class="p-2 bg-white rounded-b-2xl shadow-sm overflow-hidden">
    <div class="overflow-x-auto max-h-[65vh] custom-scrollbar">
      <table class="table table-zebra w-full border-separate border-spacing-0">
        <thead class="sticky top-0 z-10 bg-white">
          <tr v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
            <th v-for="header in headerGroup.headers" :key="header.id" 
                class="bg-muted/50 py-5 px-6 text-[10px] font-black uppercase tracking-[0.15em] text-muted-foreground border-b border-hair">
              <div v-if="!header.isPlaceholder" 
                   :class="header.column.getCanSort() ? 'cursor-pointer select-none flex items-center gap-2 hover:text-primary' : ''"
                   @click="header.column.getToggleSortingHandler()?.($event)">
                <flex-render :render="header.column.columnDef.header" :props="header.getContext()" />
                <span v-if="header.column.getIsSorted() === 'asc'">↑</span>
                <span v-else-if="header.column.getIsSorted() === 'desc'">↓</span>
              </div>
            </th>
          </tr>
        </thead>

        <tbody class="divide-y divide-gray-50">
          <tr v-for="row in table.getRowModel().rows" :key="row.id" class="group hover:bg-subtle transition-colors">
            <td v-for="cell in row.getVisibleCells()" :key="cell.id" class="py-4 px-6">
              <flex-render :render="cell.column.columnDef.cell" :props="cell.getContext()" />
            </td>
          </tr>
          <tr v-if="table.getRowModel().rows.length === 0">
            <td :colspan="columns.length" class="py-20 text-center opacity-30">
              <p class="font-black uppercase tracking-widest text-xs">No matching records found</p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="flex items-center justify-between p-6 border-t border-hair bg-muted/30">
      <div class="flex items-center gap-6">
        <span class="text-[10px] font-black uppercase text-muted-foreground tracking-widest">
          Showing {{ table.getRowModel().rows.length }} of {{ filteredData.length }} Records
        </span>
        <select class="select select-ghost select-xs font-black text-[10px] uppercase" 
                :value="table.getState().pagination.pageSize"
                @change="e => table.setPageSize(Number(e.target.value))">
          <option v-for="size in [10, 20, 50, 100]" :key="size" :value="size">Show {{ size }}</option>
        </select>
      </div>
      
      <div class="join shadow-sm">
        <button class="join-item btn btn-xs bg-white border-hair font-black hover:bg-primary-solid hover:text-primary-foreground" 
                :disabled="!table.getCanPreviousPage()" @click="table.previousPage()">PREV</button>
        <button class="join-item btn btn-xs bg-white border-hair font-black">
          {{ table.getState().pagination.pageIndex + 1 }} / {{ table.getPageCount() }}
        </button>
        <button class="join-item btn btn-xs bg-white border-hair font-black hover:bg-primary-solid hover:text-primary-foreground" 
                :disabled="!table.getCanNextPage()" @click="table.nextPage()">NEXT</button>
      </div>
    </div>
  </div>

  <EditModal ref="modalRef" />
</template>

<script setup>
import { ref, computed, onMounted, h } from 'vue'
import EditModal from './EditModal.vue'
import { useRouter } from 'vue-router'
import { useCertifications } from '../../../../composables/useCertifications'

// TanStack Imports
import { 
  useVueTable, getCoreRowModel, getPaginationRowModel, 
  getSortedRowModel, getFilteredRowModel, FlexRender, createColumnHelper 
} from '@tanstack/vue-table'

const { fetchCerts, certs } = useCertifications()
const modalRef = ref(null)
const router = useRouter()

// Filter States
const startDate = ref('')
const endDate = ref('')
const searchQuery = ref('')
const sorting = ref([{ id: 'date_issued', desc: true }])

/** * 1. FILTERING LOGIC 
 * We process the date filtering first to give TanStack a clean source.
 */
const filteredData = computed(() => {
  return certs.value.filter((row) => {
    if (!startDate.value && !endDate.value) return true
    const rowDate = new Date(row.date_issued).toISOString().split('T')[0]
    if (startDate.value && !endDate.value) return rowDate >= startDate.value
    if (!startDate.value && endDate.value) return rowDate <= endDate.value
    return rowDate >= startDate.value && rowDate <= endDate.value
  })
})

/** * 2. COLUMN DEFINITIONS 
 * h() is used to render custom DaisyUI components inside the cells.
 */
const columnHelper = createColumnHelper()
const columns = [
  columnHelper.accessor('resident_name', {
    header: 'Full Name',
    cell: info => h('span', { class: 'capitalize font-black text-foreground text-xs' }, info.getValue())
  }),
  columnHelper.accessor('purpose', {
    header: 'Purpose',
    cell: info => h('span', { class: 'text-xs font-bold text-foreground' }, info.getValue())
  }),
  columnHelper.accessor('date_issued', {
    header: 'Date Issued',
    cell: info => h('span', { class: 'text-xs font-mono font-bold' }, info.getValue())
  }),
  // ACTIONS COLUMN
  columnHelper.display({
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => h('div', { class: 'dropdown dropdown-left dropdown-end' }, [
      h('div', { tabindex: 0, role: 'button', class: 'btn btn-ghost btn-circle btn-xs' }, [
        h('svg', { class: 'w-5 h-5', fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor' }, [
          h('path', { 'stroke-linecap': 'round', 'stroke-width': '2', d: 'M5 12h.01M12 12h.01M19 12h.01' })
        ])
      ]),
      h('ul', { tabindex: 0, class: 'dropdown-content menu bg-base-100 rounded-box z-[50] w-40 p-2 shadow-2xl border border-hair' }, [
        h('li', {}, h('a', { onClick: () => modalRef.value.open(row.original, 'Certificate of Low Income'), class: 'font-bold' }, 'Edit Record')),
        h('div', { class: 'divider my-0' }),
        h('li', {}, h('a', { onClick: () => gotoPrintPreview(row.original), class: 'text-blue-600 font-bold' }, 'Print Preview'))
      ])
    ])
  })
]

/** * 3. TABLE INSTANCE 
 */
const table = useVueTable({
  get data() { return filteredData.value },
  columns,
  state: {
    get sorting() { return sorting.value },
    get globalFilter() { return searchQuery.value }
  },
  onSortingChange: updater => {
    sorting.value = typeof updater === 'function' ? updater(sorting.value) : updater
  },
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
  getFilteredRowModel: getFilteredRowModel(), // Handles the global search
  getPaginationRowModel: getPaginationRowModel(),
  globalFilterFn: 'includesString', // Simple efficient text search
})

const clearDateRange = () => { startDate.value = ''; endDate.value = '' }

onMounted(async () => {
  await fetchCerts('Certificate of Low Income')
})

function gotoPrintPreview(row) {
  router.push({
    path: '/certificate-preview-print',
    query: { data: encodeURIComponent(JSON.stringify(row)) }
  })
}
</script>

<style scoped>
.font-black { font-weight: 900 !important; }

/* Desktop custom scrollbar for Electron */
.custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
.custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #d1d5db; }

/* Sticky header shadow fix */
thead th { box-shadow: inset 0 -1px 0 #f3f4f6; }
</style>