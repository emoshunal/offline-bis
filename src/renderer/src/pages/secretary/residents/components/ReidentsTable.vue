<template>
  <div class="space-y-5">
    <Card class="animate-rise">
      <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between p-5">
        <div class="flex items-center gap-3">
          <div>
            <h2 class="text-xl font-black tracking-tight text-foreground">Resident <span class="text-primary-solid">Records</span></h2>
            <p class="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Barangay Population Registry</p>
          </div>
          <Badge variant="solid">{{ table.getFilteredRowModel().rows.length }} Residents</Badge>
        </div>

        <div class="flex items-center gap-2.5">
          <div class="relative">
            <Search class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input v-model="searchQuery" placeholder="Search registry..." class="h-9 w-64 pl-9 text-sm" />
          </div>

          <div class="dropdown dropdown-end">
            <Button tabindex="0" variant="outline" size="sm" as="div" role="button">
              <SlidersHorizontal class="size-4" /> Columns
            </Button>
            <ul tabindex="0" class="dropdown-content z-[100] mt-2 w-60 rounded-xl border border-hair bg-popover p-3 shadow-xl">
              <li class="px-1 pb-2 text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">Display Preferences</li>
              <li v-for="column in table.getAllLeafColumns().filter(c => c.id !== 'actions')" :key="column.id">
                <label class="flex items-center gap-3 cursor-pointer rounded-lg px-2 py-2 transition-colors hover:bg-subtle">
                  <input type="checkbox" :checked="column.getIsVisible()" @change="column.getToggleVisibilityHandler()($event)" class="accent-primary-solid size-3.5" />
                  <span class="text-[11px] font-bold text-foreground">{{ column.columnDef.header }}</span>
                </label>
              </li>
            </ul>
          </div>

          <Button size="sm" @click="router.push('/newresident')">
            <Plus class="size-4" /> Add Resident
          </Button>
        </div>
      </div>
    </Card>

    <Card class="overflow-hidden animate-rise" style="animation-delay: 80ms">
      <div class="overflow-x-auto max-h-[68vh] custom-scrollbar">
        <table class="w-full border-separate border-spacing-0 text-sm">
          <thead class="sticky top-0 z-20">
            <tr v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
              <th v-for="header in headerGroup.headers" :key="header.id"
                  class="border-b border-hair bg-muted/60 px-5 py-4 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground backdrop-blur">
                <div v-if="!header.isPlaceholder"
                     :class="header.column.getCanSort() ? 'cursor-pointer select-none flex items-center gap-1.5 hover:text-primary-solid transition-colors' : ''"
                     @click="header.column.getToggleSortingHandler()?.($event)">
                  <flex-render :render="header.column.columnDef.header" :props="header.getContext()" />
                  <ArrowUp v-if="header.column.getIsSorted() === 'asc'" class="size-3 text-primary-solid" />
                  <ArrowDown v-else-if="header.column.getIsSorted() === 'desc'" class="size-3 text-primary-solid" />
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in table.getRowModel().rows" :key="row.id" class="transition-colors hover:bg-subtle/60">
              <td v-for="cell in row.getVisibleCells()" :key="cell.id" class="border-b border-hair/70 px-5 py-3">
                <flex-render :render="cell.column.columnDef.cell" :props="cell.getContext()" />
              </td>
            </tr>
            <tr v-if="!table.getRowModel().rows.length">
              <td :colspan="table.getAllLeafColumns().length" class="px-5 py-12 text-center text-muted-foreground">No residents found.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex items-center justify-between border-t border-hair px-5 py-3">
        <span class="text-[11px] font-bold uppercase text-muted-foreground tracking-widest">
          Page {{ table.getState().pagination.pageIndex + 1 }} of {{ table.getPageCount() || 1 }}
        </span>
        <div class="flex gap-2">
          <Button variant="outline" size="sm" :disabled="!table.getCanPreviousPage()" @click="table.previousPage()">Prev</Button>
          <Button variant="outline" size="sm" :disabled="!table.getCanNextPage()" @click="table.nextPage()">Next</Button>
        </div>
      </div>
    </Card>

    <RemarksModal ref="remarksModalRef" @remarks-saved="fetchResidents" />
    <MoreDialog ref="moreDialogRef" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, h } from 'vue'
import { useRouter } from 'vue-router'
import { Search, SlidersHorizontal, Plus, ArrowUp, ArrowDown } from 'lucide-vue-next'
import { Card, Badge, Button, Input } from '../../../../components/ui'
import { useResidents } from '../../../../composables/useResidents'
import RemarksModal from './RemarksModal.vue'
import MoreDialog from './MoreDialog.vue'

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
const columnVisibility = ref({})

const props = defineProps({
  residents: { type: Array, default: () => [] }
})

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

const columnHelper = createColumnHelper()

const columns = [
  columnHelper.accessor('resident_name', {
    header: 'Resident Name',
    cell: info => h('div', { class: 'flex items-center gap-3' }, [
      h('div', { class: 'h-8 w-8 rounded-lg bg-subtle text-primary-solid flex items-center justify-center font-black text-xs uppercase' },
        (info.getValue() || '?').charAt(0)),
      h('span', { class: 'font-bold text-foreground text-[13px] tracking-tight' }, info.getValue())
    ])
  }),
  columnHelper.accessor('residency_status', {
    header: 'Status',
    cell: info => {
      const status = info.getValue()
      const colors = {
        'Permanent': 'bg-success/12 text-success',
        'Temporary': 'bg-primary-solid/10 text-primary-solid',
        'Boarder': 'bg-gold/15 text-[#8a6d00]',
        'Tenant': 'bg-primary-solid/10 text-primary-solid'
      }
      return h('span', {
        class: `inline-flex px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${colors[status] || 'bg-muted text-muted-foreground'}`
      }, status || '—')
    }
  }),
  columnHelper.accessor('gender', { header: 'Gender', cell: info => info.getValue() || '—' }),
  columnHelper.accessor('age', { header: 'Age' }),
  columnHelper.accessor('marital_status', { header: 'Civil Status', cell: info => info.getValue() || '—' }),
  columnHelper.accessor('sitio', { header: 'Sitio', cell: info => info.getValue() || '—' }),
  columnHelper.accessor('tags', {
    header: 'Remarks',
    cell: info => info.getValue()
      ? h('span', { class: 'text-[10px] font-bold text-destructive bg-destructive/10 px-2 py-0.5 rounded-md uppercase' }, info.getValue())
      : h('span', { class: 'text-muted-foreground/50 text-[11px] italic' }, 'No remarks')
  }),
  columnHelper.display({
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => h('div', { class: 'dropdown dropdown-left' }, [
      h('button', { tabindex: 0, class: 'inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-subtle hover:text-foreground' }, [
        h('svg', { width: '16', height: '16', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.5' }, [
          h('circle', { cx: '12', cy: '12', r: '1' }), h('circle', { cx: '19', cy: '12', r: '1' }), h('circle', { cx: '5', cy: '12', r: '1' })
        ])
      ]),
      h('ul', { tabindex: 0, class: 'dropdown-content z-50 mt-1 w-48 rounded-xl border border-hair bg-popover p-1.5 shadow-xl' }, [
        h('li', {}, h('a', { onClick: () => viewRow(row.original), class: 'flex cursor-pointer rounded-lg px-3 py-2 text-[11px] font-bold text-foreground hover:bg-subtle' }, 'View Profile')),
        h('li', {}, h('a', { onClick: () => setRemarks(row.original.resident_id), class: 'flex cursor-pointer rounded-lg px-3 py-2 text-[11px] font-bold text-gold-foreground hover:bg-subtle' }, 'Set Remarks')),
        h('li', {}, h('a', { onClick: () => moreDialogRef.value.open(row.original), class: 'flex cursor-pointer rounded-lg px-3 py-2 text-[11px] font-bold text-primary-solid hover:bg-subtle' }, 'Issue Certificate'))
      ])
    ])
  })
]

const table = useVueTable({
  get data() { return processedResidents.value },
  columns,
  state: {
    get sorting() { return sorting.value },
    get globalFilter() { return searchQuery.value },
    get columnVisibility() { return columnVisibility.value }
  },
  onSortingChange: updater => { sorting.value = typeof updater === 'function' ? updater(sorting.value) : updater },
  onColumnVisibilityChange: updater => { columnVisibility.value = typeof updater === 'function' ? updater(columnVisibility.value) : updater },
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  getPaginationRowModel: getPaginationRowModel(),
  globalFilterFn: 'includesString'
})

onMounted(async () => { await fetchResidents() })
const viewRow = (row) => router.push({ path: '/view-resident', query: { data: encodeURIComponent(JSON.stringify(row)) } })
const setRemarks = (id) => remarksModalRef.value.open(id)
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: var(--border-hair); border-radius: 10px; }
</style>
