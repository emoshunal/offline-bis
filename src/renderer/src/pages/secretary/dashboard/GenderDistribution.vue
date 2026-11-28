<template>
  <div class="card bg-white border border-slate-200 shadow-sm rounded-2xl h-full flex flex-col transition-all hover:shadow-md">
    <div class="p-5 border-b border-slate-50">
      <h3 class="text-xs font-black text-slate-700 uppercase tracking-widest">Gender Distribution</h3>
      <p class="text-[9px] font-bold text-slate-400 uppercase mt-0.5">All registered residents</p>
    </div>

    <div class="p-6 flex-1 flex flex-col items-center justify-center relative">
      <div class="relative w-full max-w-[200px]">
        <canvas ref="canvas"></canvas>
        <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span class="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Total</span>
          <span class="text-xl font-black text-slate-800">{{ total.toLocaleString() }}</span>
        </div>
      </div>

      <div class="mt-8 w-full space-y-3">
        <div v-for="row in rows" :key="row.label" class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div :style="{ backgroundColor: row.color }" class="w-2 h-2 rounded-full"></div>
            <span class="text-xs font-bold text-slate-600">{{ row.label }}</span>
          </div>
          <div class="flex gap-4 items-center">
            <span class="text-xs font-black text-slate-800">{{ row.value.toLocaleString() }}</span>
            <span class="text-[10px] font-black text-slate-400 w-10 text-right">{{ percent(row.value, total) }}%</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useDashboard } from '../../../composables/useDashboard'
import { useChart, FLAG, tooltipStyle, percent } from '../../../composables/useChart'

const { summary } = useDashboard()
const canvas = ref(null)

const rows = computed(() => {
  const g = summary.value?.gender || { Male: 0, Female: 0, Unspecified: 0 }
  const list = [
    { label: 'Male', value: g.Male, color: FLAG.blue },
    { label: 'Female', value: g.Female, color: FLAG.red }
  ]
  if (g.Unspecified) list.push({ label: 'Not specified', value: g.Unspecified, color: FLAG.slate })
  return list
})
const total = computed(() => rows.value.reduce((a, r) => a + r.value, 0))

useChart(
  canvas,
  () => ({
    type: 'doughnut',
    data: {
      labels: rows.value.map((r) => r.label),
      datasets: [
        {
          data: total.value ? rows.value.map((r) => r.value) : [1],
          backgroundColor: total.value ? rows.value.map((r) => r.color) : ['#E2E8F0'],
          borderWidth: 0,
          hoverOffset: 8,
          cutout: '80%'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: { legend: { display: false }, tooltip: { ...tooltipStyle, enabled: total.value > 0 } }
    }
  }),
  summary
)
</script>
