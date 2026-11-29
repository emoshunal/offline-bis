<template>
  <div class="card bg-white border border-slate-200 shadow-sm rounded-2xl h-full flex flex-col transition-all hover:shadow-md">
    <div class="p-5 border-b border-slate-50 flex items-center justify-between">
      <div>
        <h3 class="text-xs font-black text-slate-700 uppercase tracking-widest">Population per {{ unitLabel }}</h3>
        <p class="text-[9px] font-bold text-slate-400 uppercase mt-0.5">Geographic distribution of residents</p>
      </div>
      <span v-if="rows.length" class="text-[10px] font-black text-primary bg-primary/5 px-2 py-1 rounded-md">
        Avg: {{ average.toLocaleString() }}
      </span>
    </div>

    <div class="p-6 flex-1 min-h-[300px] relative">
      <canvas ref="canvas"></canvas>
      <p v-if="!rows.length" class="absolute inset-0 grid place-items-center text-xs font-bold text-slate-400">No residents yet</p>
    </div>

    <div v-if="largest" class="px-5 py-3 bg-slate-50/50 border-t border-slate-50 flex items-center gap-2">
      <div class="w-2 h-2 rounded-full bg-primary"></div>
      <p class="text-[10px] font-bold text-slate-500 uppercase">
        Most populated: <span class="text-slate-800">{{ largest.name }}</span>
        with {{ largest.count.toLocaleString() }} residents
        <template v-if="average">({{ Math.round((largest.count / average) * 100) }}% of average)</template>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useDashboard } from '../../../composables/useDashboard'
import { useChart, FLAG, tooltipStyle } from '../../../composables/useChart'

const { summary } = useDashboard()
const canvas = ref(null)

const unitLabel = computed(() => summary.value?.unitLabel || 'Sitio')
const rows = computed(() => summary.value?.population || [])
const named = computed(() => rows.value.filter((r) => r.key !== '~unspecified'))
const average = computed(() =>
  named.value.length ? Math.round(named.value.reduce((a, r) => a + r.count, 0) / named.value.length) : 0
)
const largest = computed(() => [...named.value].sort((a, b) => b.count - a.count)[0])

useChart(
  canvas,
  (_, ctx) => {
    if (!rows.value.length) return null
    const gradient = ctx.createLinearGradient(0, 0, 0, 400)
    gradient.addColorStop(0, FLAG.blue)
    gradient.addColorStop(1, FLAG.blueLight)
    return {
      type: 'bar',
      data: {
        labels: rows.value.map((r) => r.name),
        datasets: [
          {
            label: 'Residents',
            data: rows.value.map((r) => r.count),
            backgroundColor: rows.value.map((r) =>
              r.key === '~unspecified' ? FLAG.slate : r === largest.value ? FLAG.red : gradient
            ),
            borderRadius: 6,
            maxBarThickness: 32
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          annotation: average.value
            ? {
                annotations: {
                  avg: {
                    type: 'line',
                    yMin: average.value,
                    yMax: average.value,
                    borderColor: FLAG.slate,
                    borderWidth: 1,
                    borderDash: [6, 6],
                    label: {
                      display: true,
                      content: 'Average',
                      position: 'end',
                      backgroundColor: FLAG.slate,
                      font: { size: 9, weight: 'bold' }
                    }
                  }
                }
              }
            : {},
          tooltip: tooltipStyle
        },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 10, weight: '700' }, color: '#64748b' } },
          y: {
            beginAtZero: true,
            grid: { color: '#f1f5f9' },
            ticks: { precision: 0, font: { size: 10, weight: '600' }, color: '#94a3b8' }
          }
        }
      }
    }
  },
  summary
)
</script>
