<template>
  <div class="card bg-white border border-slate-200 shadow-sm rounded-2xl h-full flex flex-col transition-all hover:shadow-md">
    <div class="p-5 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
      <div>
        <h3 class="text-sm font-black text-slate-700 uppercase tracking-tight">Households by Tenure</h3>
        <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Ownership status per {{ unitLabel }}
        </p>
      </div>
      <span class="text-[10px] font-black text-slate-500">{{ totalHouseholds.toLocaleString() }} households</span>
    </div>

    <div class="p-6 flex-1 min-h-[350px] relative">
      <canvas ref="canvas"></canvas>
      <p v-if="!totalHouseholds" class="absolute inset-0 grid place-items-center text-xs font-bold text-slate-400">
        No households yet
      </p>
    </div>

    <div class="px-5 py-3 bg-slate-50/50 border-t border-slate-50 flex flex-wrap gap-x-6 gap-y-1 items-center">
      <span class="text-[9px] font-black text-slate-400 uppercase">Water system:</span>
      <span v-for="(count, level) in water" :key="level" class="text-[10px] font-bold text-slate-600">
        {{ level }} <span class="text-slate-400">· {{ count }}</span>
      </span>
      <span v-if="!Object.keys(water).length" class="text-[10px] text-slate-400">No data</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useDashboard } from '../../../composables/useDashboard'
import { useChart, FLAG, tooltipStyle } from '../../../composables/useChart'

const { summary } = useDashboard()
const canvas = ref(null)

const COLORS = {
  Owned: FLAG.blue,
  Renting: FLAG.blueLight,
  'Rent-Free': FLAG.gold,
  'Informal Settler': FLAG.red,
  'Other / Not set': FLAG.slate
}

const unitLabel = computed(() => summary.value?.unitLabel || 'Sitio')
const tenure = computed(() => summary.value?.householdTenure || { groups: [], sitios: [] })
const water = computed(() => summary.value?.water || {})
const totalHouseholds = computed(() =>
  tenure.value.sitios.reduce((a, s) => a + Object.values(s.counts).reduce((x, y) => x + y, 0), 0)
)

useChart(
  canvas,
  () =>
    totalHouseholds.value
      ? {
          type: 'bar',
          data: {
            labels: tenure.value.sitios.map((s) => s.name),
            datasets: tenure.value.groups
              .map((g) => ({
                label: g,
                data: tenure.value.sitios.map((s) => s.counts[g]),
                backgroundColor: COLORS[g],
                borderRadius: 3
              }))
              .filter((d) => d.data.some((v) => v > 0))
          },
          options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'bottom',
                align: 'start',
                labels: { boxWidth: 8, boxHeight: 8, usePointStyle: true, font: { size: 10, weight: '700' }, padding: 15 }
              },
              tooltip: tooltipStyle
            },
            scales: {
              x: { stacked: true, grid: { display: false }, ticks: { precision: 0, font: { size: 10, weight: '600' } } },
              y: { stacked: true, grid: { color: '#f1f5f9' }, ticks: { font: { size: 11, weight: '700' } } }
            }
          }
        }
      : null,
  summary
)
</script>
