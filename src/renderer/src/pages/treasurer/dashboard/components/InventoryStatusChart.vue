<template>
  <div class="bg-base-100 border border-base-300 rounded-2xl p-5 shadow-sm h-full flex flex-col">
    <h3 class="text-xs font-black uppercase tracking-widest text-base-content/70">Inventory Status</h3>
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

const subtitle = computed(() => `${props.summary?.inventory.items || 0} items · stock value ${peso(props.summary?.inventory.stockValue)}`)
const empty = computed(() => !props.summary?.inventory.items)
const emptyText = 'No inventory items'
const build = (s) => ({
  type: 'doughnut',
  data: {
    labels: ['In stock', 'Low stock', 'Out of stock'],
    datasets: [{ data: [s.inventory.inStock, s.inventory.lowStock, s.inventory.outOfStock], backgroundColor: [FLAG.blue, FLAG.gold, FLAG.red], borderWidth: 0 }]
  },
  options: { responsive: true, maintainAspectRatio: false, cutout: '70%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 10 } }, tooltip: tooltipStyle } }
})
useChart(canvas, (s) => (empty.value ? null : build(s)), toRef(props, 'summary'))
</script>
