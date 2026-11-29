<template>
  <DataTableShell
    title="Issued"
    accent="Records"
    :subtitle="certType"
    :count="filteredData.length"
    count-label="issued"
    :search="searchQuery"
    search-placeholder="Search registry..."
    :page="table.getState().pagination.pageIndex + 1"
    :page-count="table.getPageCount()"
    :empty="!table.getRowModel().rows.length"
    :colspan="columns.length"
    @update:search="searchQuery = $event"
    @prev="table.previousPage()"
    @next="table.nextPage()"
  >
    <template #filters>
      <div class="flex items-center gap-1.5 rounded-lg border border-input bg-card px-2 h-9">
        <span class="text-[10px] font-bold uppercase text-muted-foreground">From</span>
        <input type="date" v-model="startDate" class="bg-transparent text-xs font-semibold focus:outline-none" />
        <span class="h-4 w-px bg-hair"></span>
        <span class="text-[10px] font-bold uppercase text-muted-foreground">To</span>
        <input type="date" v-model="endDate" class="bg-transparent text-xs font-semibold focus:outline-none" />
      </div>
      <Button v-if="startDate || endDate" variant="ghost" size="sm" class="text-destructive" @click="clearDateRange">
        Clear
      </Button>
    </template>

    <template #head>
      <th
        v-for="header in table.getHeaderGroups()[0].headers"
        :key="header.id"
        class="dt-th"
        :class="[header.column.id === 'actions' ? 'dt-th-right' : '', header.column.getCanSort() ? 'dt-th-sortable' : '']"
        @click="header.column.getToggleSortingHandler()?.($event)"
      >
        <span class="inline-flex items-center gap-1.5">
          <flex-render :render="header.column.columnDef.header" :props="header.getContext()" />
          <ArrowUp v-if="header.column.getIsSorted() === 'asc'" class="size-3 text-primary-solid" />
          <ArrowDown v-else-if="header.column.getIsSorted() === 'desc'" class="size-3 text-primary-solid" />
        </span>
      </th>
    </template>

    <template #body>
      <tr v-for="row in table.getRowModel().rows" :key="row.id" class="dt-row">
        <td
          v-for="cell in row.getVisibleCells()"
          :key="cell.id"
          class="dt-td"
          :class="cell.column.id === 'actions' ? 'dt-td-right' : ''"
        >
          <flex-render :render="cell.column.columnDef.cell" :props="cell.getContext()" />
        </td>
      </tr>
    </template>

    <template #empty>No {{ certType.toLowerCase() }} issued yet.</template>
  </DataTableShell>

  <EditModal ref="modalRef" />
</template>

<script setup>
import { ref, computed, onMounted, h, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowUp, ArrowDown } from 'lucide-vue-next'
import { DataTableShell, Button } from '../../../../components/ui'
import EditModal from './EditModal.vue'
import { useCertifications } from '../../../../composables/useCertifications'
import {
  useVueTable, getCoreRowModel, getPaginationRowModel,
  getSortedRowModel, getFilteredRowModel, FlexRender, createColumnHelper
} from '@tanstack/vue-table'

const props = defineProps({
  certType: { type: String, required: true }
})

const { fetchCerts, certs } = useCertifications()
const modalRef = ref(null)
const router = useRouter()

const startDate = ref('')
const endDate = ref('')
const searchQuery = ref('')
const sorting = ref([{ id: 'date_issued', desc: true }])

const filteredData = computed(() =>
  certs.value.filter((row) => {
    if (!startDate.value && !endDate.value) return true
    const d = new Date(row.date_issued)
    if (Number.isNaN(d.getTime())) return false
    const rowDate = d.toISOString().split('T')[0]
    if (startDate.value && !endDate.value) return rowDate >= startDate.value
    if (!startDate.value && endDate.value) return rowDate <= endDate.value
    return rowDate >= startDate.value && rowDate <= endDate.value
  })
)

const columnHelper = createColumnHelper()
const columns = [
  columnHelper.accessor('resident_name', {
    header: 'Full Name',
    cell: (info) =>
      h('div', { class: 'flex items-center gap-3' }, [
        h('span', { class: 'dt-initial' }, (info.getValue() || '?').charAt(0)),
        h('span', { class: 'font-bold text-foreground text-[13px] capitalize' }, info.getValue() || '—')
      ])
  }),
  columnHelper.accessor('control_number', {
    header: 'Control No.',
    cell: (info) => h('span', { class: 'font-mono text-xs text-muted-foreground' }, info.getValue() || '—')
  }),
  columnHelper.accessor('purpose', {
    header: 'Purpose',
    cell: (info) => h('span', { class: 'text-[13px] text-foreground' }, info.getValue() || '—')
  }),
  columnHelper.accessor('date_issued', {
    header: 'Date Issued',
    cell: (info) => h('span', { class: 'text-[13px] text-muted-foreground' }, info.getValue() || '—')
  }),
  columnHelper.display({
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) =>
      h('div', { class: 'dropdown dropdown-left dropdown-end' }, [
        h(
          'button',
          {
            tabindex: 0,
            class:
              'inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-subtle hover:text-foreground'
          },
          [
            h('svg', { width: '16', height: '16', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.5' }, [
              h('circle', { cx: '12', cy: '12', r: '1' }),
              h('circle', { cx: '19', cy: '12', r: '1' }),
              h('circle', { cx: '5', cy: '12', r: '1' })
            ])
          ]
        ),
        h('ul', { tabindex: 0, class: 'dropdown-content z-50 mt-1 w-44 rounded-xl border border-hair bg-popover p-1.5 shadow-xl text-left' }, [
          h('li', {}, h('a', {
            onClick: () => modalRef.value.open(row.original, props.certType),
            class: 'flex cursor-pointer rounded-lg px-3 py-2 text-[11px] font-bold text-foreground hover:bg-subtle'
          }, 'Edit Record')),
          h('li', {}, h('a', {
            onClick: () => gotoPrintPreview(row.original),
            class: 'flex cursor-pointer rounded-lg px-3 py-2 text-[11px] font-bold text-primary-solid hover:bg-subtle'
          }, 'Print Preview'))
        ])
      ])
  })
]

const table = useVueTable({
  get data() { return filteredData.value },
  columns,
  state: {
    get sorting() { return sorting.value },
    get globalFilter() { return searchQuery.value }
  },
  onSortingChange: (updater) => { sorting.value = typeof updater === 'function' ? updater(sorting.value) : updater },
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  getPaginationRowModel: getPaginationRowModel(),
  globalFilterFn: 'includesString'
})

const clearDateRange = () => { startDate.value = ''; endDate.value = '' }

const load = () => fetchCerts(props.certType)
onMounted(load)
watch(() => props.certType, load)

function gotoPrintPreview(row) {
  router.push({ path: '/certificate-preview-print', query: { data: encodeURIComponent(JSON.stringify(row)) } })
}
</script>
