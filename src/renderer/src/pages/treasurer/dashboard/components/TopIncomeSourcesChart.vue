<template>
  <div class="bg-base-100 border border-base-300 rounded-2xl p-5 shadow-sm h-full flex flex-col">
    <h3 class="text-xs font-black uppercase tracking-widest text-base-content/70">Top Income Sources</h3>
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

const subtitle = 'Valid receipts, year to date'
const empty = computed(() => !props.summary?.incomeByCategory.length)
const emptyText = 'No collections yet'
const build = (s) => ({
  type: 'doughnut',
  data: {
    labels: s.incomeByCategory.map((r) => r.label),
    datasets: [{
      data: s.incomeByCategory.map((r) => r.amount),
      backgroundColor: [FLAG.blue, FLAG.gold, FLAG.red, FLAG.blueLight, FLAG.redLight, FLAG.bluePale, FLAG.slate, FLAG.navy],
      borderWidth: 0
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '60%',
    plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } }, tooltip: { ...tooltipStyle, callbacks: { label: (c) => ` ${peso(c.raw)}` } } }
  }
})
useChart(canvas, (s) => (empty.value ? null : build(s)), toRef(props, 'summary'))
</script>
