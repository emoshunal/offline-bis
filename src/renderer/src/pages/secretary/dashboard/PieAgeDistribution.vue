<template>
  <div class="card bg-white border border-slate-200 shadow-sm rounded-2xl h-full flex flex-col transition-all hover:shadow-md">
    <div class="p-5 border-b border-slate-50 flex items-center justify-between">
      <div>
        <h3 class="text-xs font-black text-slate-700 uppercase tracking-widest">Age Demographics</h3>
        <p class="text-[9px] font-bold text-slate-400 uppercase mt-0.5">By life stage, from date of birth</p>
      </div>
    </div>

    <div class="p-6 flex-1 flex flex-col items-center justify-center relative min-h-[320px]">
      <div class="w-full max-w-[240px] relative">
        <canvas ref="canvas"></canvas>
        <p v-if="!total" class="absolute inset-0 grid place-items-center text-xs font-bold text-slate-400">No residents yet</p>
      </div>

      <div class="mt-6 w-full grid grid-cols-2 gap-3">
        <div v-for="(g, i) in groups" :key="g.label" class="flex flex-col p-2 rounded-xl border border-slate-100 bg-slate-50/40">
          <div class="flex items-center gap-1.5 mb-1">
            <div :style="{ backgroundColor: colors[i] }" class="w-2 h-2 rounded-full"></div>
            <span class="text-[10px] font-black text-slate-500 uppercase truncate">{{ g.label }}</span>
          </div>
          <div class="flex items-baseline gap-1">
            <span class="text-sm font-black text-slate-800">{{ g.count.toLocaleString() }}</span>
            <span class="text-[9px] font-bold text-slate-400">{{ percent(g.count, total) }}%</span>
          </div>
        </div>
      </div>
      <p v-if="unknown" class="text-[10px] text-slate-400 mt-3">{{ unknown }} resident(s) have no date of birth</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useDashboard } from '../../../composables/useDashboard'
import { useChart, FLAG, tooltipStyle, percent } from '../../../composables/useChart'

const { summary } = useDashboard()
const canvas = ref(null)
const colors = [FLAG.blueLight, FLAG.gold, FLAG.blue, FLAG.red]

const groups = computed(() => summary.value?.ageGroups || [])
const total = computed(() => groups.value.reduce((a, g) => a + g.count, 0))
const unknown = computed(() => summary.value?.ageUnknown || 0)

useChart(
  canvas,
  () =>
    total.value
      ? {
          type: 'polarArea',
          data: {
            labels: groups.value.map((g) => g.label),
            datasets: [
              {
                data: groups.value.map((g) => g.count),
                backgroundColor: colors.map((c) => c + 'CC'),
                borderColor: '#ffffff',
                borderWidth: 2
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: { r: { display: false } },
            plugins: { legend: { display: false }, tooltip: tooltipStyle }
          }
        }
      : null,
  summary
)
</script>
