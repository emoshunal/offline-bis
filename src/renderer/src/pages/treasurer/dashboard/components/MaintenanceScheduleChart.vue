<template>
  <div class="bg-base-100 border border-base-300 rounded-2xl p-5 shadow-sm h-full flex flex-col">
    <h3 class="text-xs font-black uppercase tracking-widest text-base-content/70">Maintenance Schedule</h3>
    <p class="text-[11px] text-base-content/50 mb-3">{{ subtitle }}</p>
    <div class="relative flex-1 min-h-[240px]">
      <canvas ref="canvas"></canvas>
      <p v-if="empty" class="absolute inset-0 grid place-items-center text-sm text-base-content/50">{{ emptyText }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, toRef } from 'vue'
import { useChart, FLAG, tooltipStyle } from '../../../../composables/useChart'
import { peso } from '../../../../composables/useTreasury'

const props = defineProps({ summary: Object })
const canvas = ref(null)

const subtitle = computed(() => `${props.summary?.maintenance.openCount || 0} open · ${peso(props.summary?.maintenance.costForYear)} spent this year`)
const empty = computed(() => !props.summary?.maintenance.months.some((m) => m.done || m.open))
const emptyText = 'No maintenance in the last 3 or next 5 months'
const build = (s) => ({
  type: 'bar',
  data: {
    labels: s.maintenance.months.map((m) => m.label),
    datasets: [
      { label: 'Completed', data: s.maintenance.months.map((m) => m.done), backgroundColor: FLAG.blue, borderRadius: 4 },
      { label: 'Scheduled / Pending', data: s.maintenance.months.map((m) => m.open), backgroundColor: FLAG.gold, borderRadius: 4 }
    ]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } }, tooltip: tooltipStyle },
    scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, beginAtZero: true, ticks: { precision: 0 } } }
  }
})
useChart(canvas, (s) => (empty.value ? null : build(s)), toRef(props, 'summary'))
</script>
