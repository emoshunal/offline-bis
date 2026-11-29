<template>
  <div class="card bg-white border border-slate-200 shadow-sm rounded-2xl h-full flex flex-col transition-all hover:shadow-md">
    <div class="p-5 border-b border-slate-50 flex items-center justify-between">
      <div>
        <h3 class="text-xs font-black text-slate-700 uppercase tracking-widest">Socioeconomic Profile</h3>
        <p class="text-[9px] font-bold text-slate-400 uppercase mt-0.5">Monthly household income (PIDS income classes)</p>
      </div>
      <div v-if="poor" class="badge badge-error badge-outline font-black text-[9px] px-2 py-3 border-2 uppercase">
        Vulnerability Alert
      </div>
    </div>

    <div class="p-6 flex-1 flex flex-col items-center justify-start relative min-h-[320px]">
      <div class="relative w-full max-w-[280px] h-[150px]">
        <canvas ref="canvas"></canvas>
        <div class="absolute bottom-0 inset-x-0 flex flex-col items-center pointer-events-none pb-1">
          <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Households with income data</span>
          <span class="text-2xl font-black text-slate-800">{{ classified.toLocaleString() }}</span>
        </div>
      </div>

      <div class="mt-6 w-full grid grid-cols-3 gap-2">
        <div v-for="(c, i) in classes" :key="c.label" class="flex flex-col p-2 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
          <div class="flex items-center gap-1.5 mb-1">
            <div :style="{ backgroundColor: colors[i] }" class="w-1.5 h-1.5 rounded-full"></div>
            <span class="text-[8px] font-black text-slate-500 uppercase truncate">{{ c.label }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-xs font-black text-slate-800">{{ c.count.toLocaleString() }}</span>
            <span class="text-[9px] font-bold text-slate-400">{{ percent(c.count, classified) }}%</span>
          </div>
        </div>
      </div>
      <p v-if="unknown" class="text-[10px] text-slate-400 mt-3">{{ unknown }} household(s) have no income recorded</p>
    </div>

    <div v-if="poor" class="px-5 py-3 bg-red-50/40 border-t border-red-50 flex items-center justify-between">
      <span class="text-[9px] font-black text-red-600 uppercase">
        Prioritize {{ poor.toLocaleString() }} poor household(s) for aid
      </span>
      <RouterLink to="/households" class="btn btn-ghost btn-xs text-red-600 font-black text-[9px] uppercase">
        View households
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useDashboard } from '../../../composables/useDashboard'
import { useChart, FLAG, tooltipStyle, percent } from '../../../composables/useChart'

const { summary } = useDashboard()
const canvas = ref(null)
const colors = [FLAG.red, FLAG.gold, FLAG.blue, FLAG.blueLight, FLAG.bluePale, FLAG.redLight, FLAG.slate]

const classes = computed(() => summary.value?.incomeClasses || [])
const classified = computed(() => classes.value.reduce((a, c) => a + c.count, 0))
const unknown = computed(() => summary.value?.incomeUnknown || 0)
const poor = computed(() => classes.value.find((c) => c.label === 'Poor')?.count || 0)

useChart(
  canvas,
  () => ({
    type: 'doughnut',
    data: {
      labels: classes.value.map((c) => c.label),
      datasets: [
        {
          data: classified.value ? classes.value.map((c) => c.count) : [1],
          backgroundColor: classified.value ? colors : ['#E2E8F0'],
          borderWidth: 0,
          circumference: 180,
          rotation: -90,
          cutout: '85%',
          borderRadius: 10
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { ...tooltipStyle, enabled: classified.value > 0 } }
    }
  }),
  summary
)
</script>
