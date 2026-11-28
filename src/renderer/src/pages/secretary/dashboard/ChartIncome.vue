<template>
  <div class="card bg-white border border-slate-200 shadow-sm rounded-2xl h-full flex flex-col transition-all hover:shadow-md">
    <div class="p-5 border-b border-slate-50 flex items-center justify-between bg-slate-50/20">
      <div>
        <h3 class="text-xs font-black text-slate-700 uppercase tracking-widest">Livelihood Profile</h3>
        <p class="text-[9px] font-bold text-slate-400 uppercase mt-0.5">Residents by source of income</p>
      </div>
    </div>

    <div class="p-6 flex-1 flex flex-col items-center justify-center relative min-h-[340px]">
      <div class="relative w-full max-w-[210px]">
        <canvas ref="canvas"></canvas>
        <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span class="text-[9px] font-black text-slate-400 uppercase">With income</span>
          <span class="text-2xl font-black text-slate-800">{{ withIncome.toLocaleString() }}</span>
        </div>
      </div>

      <div class="mt-8 w-full grid grid-cols-2 gap-x-6 gap-y-3">
        <div v-for="row in rows" :key="row.label" class="flex flex-col">
          <div class="flex items-center gap-2 mb-1">
            <div :style="{ backgroundColor: row.color }" class="w-1.5 h-3 rounded-full"></div>
            <span class="text-[10px] font-black text-slate-500 uppercase truncate">{{ row.label }}</span>
          </div>
          <div class="flex items-center justify-between px-1">
            <span class="text-xs font-black text-slate-800">{{ row.value.toLocaleString() }}</span>
            <span class="text-[9px] font-bold text-slate-400">{{ percent(row.value, withIncome) }}%</span>
          </div>
        </div>
      </div>

      <p class="text-[10px] text-slate-400 mt-4">
        {{ notWorking.toLocaleString() }} unemployed / none
        <template v-if="unknown"> · {{ unknown.toLocaleString() }} not recorded</template>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useDashboard } from '../../../composables/useDashboard'
import { useChart, FLAG, tooltipStyle, percent } from '../../../composables/useChart'

const { summary } = useDashboard()
const canvas = ref(null)
const palette = [FLAG.blue, FLAG.blueLight, FLAG.gold, FLAG.red, FLAG.redLight, FLAG.slate]

const rows = computed(() =>
  Object.entries(summary.value?.livelihood || {})
    .filter(([label, value]) => value > 0 || label !== 'Other')
    .map(([label, value], i) => ({ label, value, color: palette[i % palette.length] }))
)
const withIncome = computed(() => rows.value.reduce((a, r) => a + r.value, 0))
const notWorking = computed(() => summary.value?.notWorking || 0)
const unknown = computed(() => summary.value?.livelihoodUnknown || 0)

useChart(
  canvas,
  () => ({
    type: 'doughnut',
    data: {
      labels: rows.value.map((r) => r.label),
      datasets: [
        {
          data: withIncome.value ? rows.value.map((r) => r.value) : [1],
          backgroundColor: withIncome.value ? rows.value.map((r) => r.color) : ['#E2E8F0'],
          borderWidth: 4,
          borderColor: '#ffffff',
          borderRadius: 2,
          cutout: '75%'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          ...tooltipStyle,
          enabled: withIncome.value > 0,
          callbacks: { label: (c) => ` ${c.raw} residents` }
        }
      }
    }
  }),
  summary
)
</script>
