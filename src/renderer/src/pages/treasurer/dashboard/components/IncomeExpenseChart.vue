<template>
  <div class="bg-base-100 border border-base-300 rounded-2xl p-5 shadow-sm h-full flex flex-col">
    <h3 class="text-xs font-black uppercase tracking-widest text-base-content/70">Income vs Expenses</h3>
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

const subtitle = computed(() => `Monthly, ${props.summary?.year || ''}`)
const empty = computed(() => !props.summary?.monthly.some((m) => m.income || m.expenses))
const emptyText = 'No income or expenses recorded this year'
const build = (s) => ({
  type: 'bar',
  data: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      { label: 'Income', data: s.monthly.map((m) => m.income), backgroundColor: FLAG.blue, borderRadius: 4 },
      { label: 'Expenses', data: s.monthly.map((m) => m.expenses), backgroundColor: FLAG.red, borderRadius: 4 }
    ]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' }, tooltip: { ...tooltipStyle, callbacks: { label: (c) => ` ${c.dataset.label}: ${peso(c.raw)}` } } },
    scales: { x: { grid: { display: false } }, y: { beginAtZero: true, ticks: { callback: (v) => '₱' + Number(v).toLocaleString() } } }
  }
})
useChart(canvas, (s) => (empty.value ? null : build(s)), toRef(props, 'summary'))
</script>
