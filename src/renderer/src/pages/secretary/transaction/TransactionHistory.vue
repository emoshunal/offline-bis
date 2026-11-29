<template>
  <div class="py-8 space-y-6 font-satoshi mb-10">
    
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center ">
      <div class="lg:col-span-7">
        <div class="flex items-center gap-3 mb-2">
          <div class="h-2 w-2 rounded-full bg-primary animate-pulse"></div>
          <span class="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">Security & Audit</span>
        </div>
        <h2 class="text-3xl font-black text-gray-900 uppercase tracking-tight">System Activity Logs</h2>
        <p class="text-xs font-bold text-gray-400 mt-1 uppercase tracking-wider">
          Immutable trail of all certificate issuances and registry modifications.
        </p>
      </div>

      <div class="lg:col-span-5 flex justify-end gap-2">
        <div class="px-6 py-4 bg-gray-50 rounded-2xl border border-gray-100 text-center">
          <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Events</p>
          <p class="text-xl font-black text-primary">{{ filteredTransactions.length }}</p>
        </div>
      </div>
    </div>

    <div class="bg-white border border-gray-100 p-6 rounded-2xl shadow-xs flex flex-wrap lg:flex-nowrap items-end gap-4">
      <div class="flex-1 min-w-[200px] flex flex-col gap-2">
        <label class="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-2">Global Search</label>
        <div class="relative">
          <input 
            type="text" 
            v-model="filters.search"
            placeholder="Search action or detail..." 
            class="w-full pl-4 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary/10 transition-all"
          />
        </div>
      </div>

      <div class="flex flex-col gap-2">
        <label class="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-2">Date Range</label>
        <div class="flex items-center gap-2 bg-gray-50 p-1 rounded-xl">
          <input type="date" v-model="filters.startDate" class="bg-transparent border-none text-[11px] font-black uppercase p-2 focus:ring-0" />
          <span class="text-gray-300 px-1">—</span>
          <input type="date" v-model="filters.endDate" class="bg-transparent border-none text-[11px] font-black uppercase p-2 focus:ring-0" />
        </div>
      </div>

      <button 
        v-if="filters.startDate || filters.endDate || filters.search"
        @click="clearFilter"
        class="h-11 px-6 bg-rose-50 text-rose-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-100 transition-all"
      >
        Reset
      </button>
    </div>

    <div class="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-gray-50/50">
              <th class="px-6 py-5 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Ref ID</th>
              <th class="px-6 py-5 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Event Detail</th>
              <th class="px-6 py-5 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Timestamp</th>
              <th class="px-6 py-5 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Authorized By</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-50">
            <tr v-for="tx in paginatedLogs" :key="tx.log_id" class="group hover:bg-blue-50/30 transition-colors">
              <td class="px-6 py-5">
                <span class="font-mono text-[11px] font-bold text-gray-400 bg-gray-50 px-2 py-1 rounded">#{{ tx.log_id }}</span>
              </td>
              <td class="px-6 py-5">
                <div class="flex flex-col gap-1">
                  <span 
                    class="w-fit px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter"
                    :class="getActionClass(tx.action_type)"
                  >
                    {{ tx.action_type }}
                  </span>
                  <span class="text-sm font-bold text-gray-900 uppercase">{{ tx.action_detail }}</span>
                </div>
              </td>
              <td class="px-6 py-5">
                <span class="text-[11px] font-bold text-gray-500">{{ dateFunction(tx.timestamp) }}</span>
              </td>
              <td class="px-6 py-5">
                <div class="flex items-center gap-3">
                  <div class="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center text-primary font-black text-[10px]">
                    {{ tx.fullname.charAt(0) }}
                  </div>
                  <div class="flex flex-col leading-tight">
                    <span class="text-xs font-black text-gray-800 uppercase tracking-tight">{{ tx.fullname }}</span>
                    <span class="text-[9px] font-bold text-primary uppercase tracking-widest opacity-70">{{ tx.user_role }}</span>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="p-6 bg-gray-50/30 border-t border-gray-100 flex flex-col md:flex-row items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <span class="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Entries per page</span>
          <select v-model="pageSizeSelect" class="bg-transparent border-none text-[10px] font-black focus:ring-0 cursor-pointer">
            <option v-for="opt in pageSizeOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
          </select>
        </div>

        <div class="flex items-center gap-2">
          <button @click="goToPage(1)" :disabled="page === 1" class="p-2 text-gray-400 hover:text-primary disabled:opacity-20 transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><path d="m11 17-5-5 5-5m7 10-5-5 5-5" /></svg>
          </button>
          <button @click="prevPage()" :disabled="page === 1" class="p-2 text-gray-400 hover:text-primary disabled:opacity-20 transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><path d="m15 19-7-7 7-7" /></svg>
          </button>
          
          <div class="flex gap-1 mx-2">
            <button 
              v-for="p in pageButtons" 
              :key="p" 
              @click="goToPage(p)"
              class="h-8 w-8 rounded-lg text-[10px] font-black transition-all"
              :class="p === page ? 'bg-primary text-white shadow-lg shadow-blue-500/30' : 'bg-white border border-gray-100 text-gray-400 hover:border-blue-200'"
            >
              {{ p }}
            </button>
          </div>

          <button @click="nextPage()" :disabled="page === totalPages" class="p-2 text-gray-400 hover:text-primary disabled:opacity-20 transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" /></svg>
          </button>
          <button @click="goToPage(totalPages)" :disabled="page === totalPages" class="p-2 text-gray-400 hover:text-primary disabled:opacity-20 transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><path d="m13 17 5-5-5-5M6 17l5-5-5-5" /></svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useLogs } from '../../../composables/useLogs'

const { fetchLogs, logs } = useLogs()
const search = ref('')
const page = ref(1)
const pageSizeSelect = ref(10)
const getActionClass = (type) => {
  const t = type.toLowerCase()
  if (t.includes('create') || t.includes('add') || t.includes('issue')) return 'bg-emerald-50 text-emerald-600'
  if (t.includes('update') || t.includes('edit')) return 'bg-blue-50 text-blue-600'
  if (t.includes('delete') || t.includes('remove')) return 'bg-rose-50 text-rose-600'
  return 'bg-gray-100 text-gray-600'
}
const pageSizeOptions = [
  { value: 10, label: '10' },
  { value: 20, label: '20' },
  { value: 50, label: '50' },
  { value: 'all', label: 'All' }
]

const filteredCount = computed(() => logs.value.length)

const totalPages = computed(() => {
  if (pageSizeSelect.value === 'all') return filteredCount.value ? 1 : 0
  const size = Number(pageSizeSelect.value) || 1
  return Math.max(1, Math.ceil(filteredCount.value / size))
})

watch([filteredCount, pageSizeSelect], () => {
  page.value = 1
})

watch(page, (val) => {
  if (val < 1) page.value = 1
  if (totalPages.value && val > totalPages.value) page.value = totalPages.value
})

const pageButtons = computed(() => {
  const pages = totalPages.value
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1)

  const current = page.value
  let start = Math.max(1, current - 3)
  let end = Math.min(pages, current + 3)

  if (start === 1) end = 7
  if (end === pages) start = pages - 6

  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
})

function goToPage(n) {
  if (!n) return
  page.value = Math.min(Math.max(1, n), totalPages.value || 1)
}
function prevPage() {
  if (page.value > 1) page.value--
}
function nextPage() {
  if (page.value < totalPages.value) page.value++
}

onMounted(async () => {
  await fetchLogs()
  console.log('Logs ', logs.value[0].action_type)
})

const filters = ref({
  startDate: '',
  endDate: '',
  search: ''
})

function dateFunction(dateString) {
  const date = new Date(dateString)

  const opt = {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }

  return date.toLocaleString('en-US', opt)
}

const paginatedLogs = computed(() => {
    const list = filteredTransactions.value
    if(pageSizeSelect.value === 'all') return list

    const size = Number(pageSizeSelect.value) || 10
    const start = (page.value - 1) * size
    return list.slice(start, start + size)
})

const filteredTransactions = computed(() => {
  return logs.value.filter((tx) => {
    const matchSearch =
      tx.action_detail.toLowerCase().includes(filters.value.search.toLowerCase())

    const matchStart = filters.value.startDate ? tx.timestamp >= filters.value.startDate : true
    const matchEnd = filters.value.endDate ? tx.timestamp <= filters.value.endDate : true

    return matchSearch && matchStart && matchEnd
  })
})

function clearFilter() {
  filters.value = {
    startDate: '',
    endDate: '',
    search: ''
  }
}

</script>
