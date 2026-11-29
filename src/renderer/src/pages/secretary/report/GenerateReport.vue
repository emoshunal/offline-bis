<template>
  <div class="p-6 md:p-10 bg-gray-50/50">
    <div class="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-black text-gray-900 tracking-tight uppercase">
          Reports & <span class="text-blue-700">Analytics</span>
        </h1>
        <p class="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Data Intelligence Portal</p>
      </div>
      <div class="flex gap-2">
        <button @click="clearFilters" class="btn btn-ghost btn-sm text-[10px] font-black uppercase tracking-widest">Reset View</button>
        <button @click="generateReport" class="btn bg-blue-700 hover:bg-blue-500 text-white border-none rounded-xl px-8 shadow-lg shadow-blue-700/20 text-xs font-black uppercase ">
          Refresh Data
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-4 gap-8">
      
      <div class="xl:col-span-1 space-y-6">
        <section class="card bg-white border border-gray-100 shadow-sm rounded-2xl p-8">
          <div class="flex items-center gap-3 mb-6">
            <div class="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center text-primary">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M22 3H2l8 9v6l4 2v-8z"/></svg>
            </div>
            <h2 class="text-sm font-black uppercase tracking-tight text-gray-900">Parameters</h2>
          </div>

          <div class="space-y-4">
            <div class="form-control w-full">
              <label class="label text-[10px] font-black uppercase text-gray-400">Report Category</label>
              <select v-model="filters.type" class="select select-bordered rounded-xl bg-gray-50 border-none font-bold text-sm focus:ring-2 focus:ring-blue-600/20">
                <option value="" disabled>Select Category</option>
                <option>Residents</option>
                <option>Blotter</option>
                <option>Certificates Issued</option>
                <option>VAWC Cases</option>
              </select>
            </div>

            <div class="grid grid-cols-1 gap-4">
              <div class="form-control w-full">
                <label class="label text-[10px] font-black uppercase text-gray-400">From Date</label>
                <input type="date" v-model="filters.from" class="input input-bordered rounded-xl bg-gray-50 border-none font-bold text-sm" />
              </div>
              <div class="form-control w-full">
                <label class="label text-[10px] font-black uppercase text-gray-400">To Date</label>
                <input type="date" v-model="filters.to" class="input input-bordered rounded-xl bg-gray-50 border-none font-bold text-sm" />
              </div>
            </div>
          </div>
        </section>

        <section v-if="results.length" class="card bg-gray-900 text-white rounded-2xl p-8 shadow-2xl">
          <h2 class="text-xs font-black uppercase tracking-[0.2em] text-blue-400 mb-6">Quick Export</h2>
          <div class="grid grid-cols-1 gap-3">
            <button @click="exportReport('pdf')" class="btn btn-ghost justify-start gap-4 hover:bg-white/10 text-white rounded-2xl border border-white/10 group">
              <span class="h-8 w-8 rounded-lg bg-red-500/20 flex items-center justify-center text-red-500 group-hover:bg-red-500 group-hover:text-white transition-all">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              </span>
              <div class="text-left">
                <p class="text-xs font-black uppercase">Document (PDF)</p>
                <p class="text-[9px] font-bold text-white/40">Official Signature Ready</p>
              </div>
            </button>

            <button @click="exportReport('excel')" class="btn btn-ghost justify-start gap-4 hover:bg-white/10 text-white rounded-2xl border border-white/10 group">
              <span class="h-8 w-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M3 3h18v18H3zM3 9h18M9 3v18"/></svg>
              </span>
              <div class="text-left">
                <p class="text-xs font-black uppercase">Spreadsheet (XLS)</p>
                <p class="text-[9px] font-bold text-white/40">Raw Data Analytics</p>
              </div>
            </button>
          </div>
        </section>
      </div>

      <div class="xl:col-span-3 space-y-6">
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div v-for="(stat, i) in stats" :key="i" class="card bg-white border border-gray-100 p-6 rounded-2xl flex flex-row items-center gap-6 shadow-sm">
            <div :class="`h-14 w-14 rounded-2xl flex items-center justify-center ${stat.color} shadow-lg shadow-current/10`">
              <component :is="stat.icon" class="text-white" />
            </div>
            <div>
              <p class="text-[10px] font-black uppercase tracking-widest text-gray-400">{{ stat.label }}</p>
              <h3 class="text-2xl font-black text-gray-900">{{ stat.value }}</h3>
            </div>
          </div>
        </div>

        <section class="card bg-white border border-gray-100 shadow-sm rounded-2xl overflow-hidden">
          <div class="p-8 border-b border-gray-50 flex justify-between items-center">
            <h2 class="text-sm font-black uppercase tracking-tight text-gray-900">Data Preview</h2>
            <div v-if="results.length" class="badge badge-success badge-sm font-black text-[9px] uppercase p-3">Live Feed</div>
          </div>
          
          <div class="overflow-x-auto">
            <table class="table w-full custom-report-table">
              <thead>
                <tr>
                  <th class="text-[10px] font-black uppercase tracking-widest">Entry ID</th>
                  <th class="text-[10px] font-black uppercase tracking-widest">Subject/Resident</th>
                  <th class="text-[10px] font-black uppercase tracking-widest">Classification</th>
                  <th class="text-[10px] font-black uppercase tracking-widest">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in results" :key="index" class="hover:bg-blue-50/30 transition-colors">
                  <td class="text-xs font-bold text-gray-400">#{{ String(index + 1).padStart(3, '0') }}</td>
                  <td>
                    <div class="flex flex-col">
                      <span class="text-xs font-black uppercase tracking-tight text-gray-900">{{ item.resident }}</span>
                      <span class="text-[9px] font-bold text-blue-600 uppercase">Registered Record</span>
                    </div>
                  </td>
                  <td>
                    <div class="badge badge-outline border-gray-200 text-gray-500 font-bold text-[9px] uppercase px-3">
                      {{ item.type }}
                    </div>
                  </td>
                  <td class="text-xs font-bold text-gray-500">{{ item.dateIssued }}</td>
                </tr>
                <tr v-if="!results.length">
                  <td colspan="4" class="p-20 text-center">
                    <div class="flex flex-col items-center opacity-20">
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                      <p class="mt-4 font-black uppercase tracking-[0.2em] text-xs">No records requested</p>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const filters = ref({ from: '', to: '', type: '' })
const results = ref([])

const stats = computed(() => [
  { 
    label: 'Total Hits', 
    value: results.value.length || 0, 
    color: 'bg-blue-600',
    icon: { template: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>` } 
  },
  { 
    label: 'Selected Range', 
    value: filters.value.type || 'None', 
    color: 'bg-emerald-500',
    icon: { template: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>` } 
  },
  { 
    label: 'Compliance', 
    value: '100%', 
    color: 'bg-amber-500',
    icon: { template: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>` } 
  }
])

function generateReport() {
    results.value = [
        { id: 1, resident: "Juan Dela Cruz", type: "Residency", dateIssued: "2025-09-13" },
        { id: 2, resident: "Maria Santos", type: "Indigency", dateIssued: "2025-09-12" },
        { id: 3, resident: "Pedro Reyes", type: "Good Moral", dateIssued: "2025-09-11" },
        { id: 4, resident: "Ana Lopez", type: "Residency", dateIssued: "2025-09-10" },
        { id: 5, resident: "Carlos Mendoza", type: "Low Income", dateIssued: "2025-09-09" }
    ]
}

function clearFilters() {
    filters.value = { from: '', to: '', type: '' }
    results.value = []
}

function exportReport(format) {
    console.log(`Exporting as ${format}...`)
}
</script>

<style scoped>
.font-black { font-weight: 900 !important; }

/* Desktop-grade Scrollbars */
::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }

/* Table Fine-tuning */
.custom-report-table thead th {
  background-color: transparent !important;
  color: #9ca3af !important;
  border-bottom: 2px solid #f9fafb;
  padding: 1.5rem 2rem;
}

.custom-report-table tbody td {
  padding: 1.25rem 2rem;
  border-bottom: 1px solid #f9fafb;
}
</style>