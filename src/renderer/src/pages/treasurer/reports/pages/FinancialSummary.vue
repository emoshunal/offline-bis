<template>
  <div class="space-y-5 mt-4 overflow-y-auto max-h-[85vh] pr-1">
    <div class="flex flex-wrap justify-between items-end gap-3">
      <div>
        <h1 class="text-2xl font-black">Financial Summary</h1>
        <p class="text-sm text-muted-foreground">{{ periodLabel }} · income from valid receipts, expenses from Approved/Paid vouchers</p>
      </div>
      <div class="flex gap-2">
        <select v-model="period" class="select select-sm w-36">
          <option value="year">Whole year</option>
          <option v-for="q in 4" :key="q" :value="`q${q}`">Quarter {{ q }}</option>
          <option v-for="(m, i) in MONTHS" :key="m" :value="`m${i + 1}`">{{ m }}</option>
        </select>
        <select v-model.number="year" class="select select-sm w-28">
          <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
        </select>
      </div>
    </div>

    <div v-if="error" role="alert" class="alert alert-error alert-soft text-sm">{{ error }}</div>

    <div class="grid grid-cols-2 lg:grid-cols-5 gap-4">
      <div v-for="c in cards" :key="c.label" class="bg-base-100 border border-base-300 rounded-2xl p-4 shadow-sm">
        <p class="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{{ c.label }}</p>
        <p class="text-lg font-black mt-1" :class="c.tone">{{ c.value }}</p>
      </div>
    </div>

    <div class="grid lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 bg-base-100 border border-base-300 rounded-2xl p-5">
        <h2 class="font-bold mb-3">Income vs Expenses, {{ year }}</h2>
        <div class="h-72"><canvas ref="barCanvas"></canvas></div>
      </div>
      <div class="bg-base-100 border border-base-300 rounded-2xl p-5">
        <h2 class="font-bold mb-3">Expenses by Category</h2>
        <div class="h-72 relative">
          <canvas ref="pieCanvas"></canvas>
          <p v-if="s && !s.expenseByCategory.length" class="absolute inset-0 grid place-items-center text-sm text-muted-foreground">
            No expenses in this period
          </p>
        </div>
      </div>
    </div>

    <div class="grid lg:grid-cols-2 gap-6">
      <div v-for="t in tables" :key="t.title" class="bg-base-100 border border-base-300 rounded-2xl overflow-hidden">
        <h2 class="font-bold px-5 pt-4">{{ t.title }}</h2>
        <table class="table table-sm">
          <thead>
            <tr><th>Category</th><th class="text-right">Entries</th><th class="text-right">Amount</th><th class="text-right">Share</th></tr>
          </thead>
          <tbody>
            <tr v-for="r in t.rows" :key="r.label">
              <td>{{ r.label }}</td>
              <td class="text-right">{{ r.count }}</td>
              <td class="text-right tabular-nums">{{ peso(r.amount) }}</td>
              <td class="text-right text-muted-foreground">{{ t.total ? ((r.amount / t.total) * 100).toFixed(1) : 0 }}%</td>
            </tr>
            <tr v-if="!t.rows.length"><td colspan="4" class="text-center text-muted-foreground py-6">None in this period</td></tr>
          </tbody>
          <tfoot v-if="t.rows.length">
            <tr><th>Total</th><th></th><th class="text-right">{{ peso(t.total) }}</th><th></th></tr>
          </tfoot>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { treasuryApi, peso, MONTHS } from '../../../../composables/useTreasury'
import { useChart, FLAG, tooltipStyle } from '../../../../composables/useChart'
import { periodRange } from '../periods'

const year = ref(new Date().getFullYear())
const period = ref('year')
const years = Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - i)
const s = ref(null)
const error = ref('')
const barCanvas = ref(null)
const pieCanvas = ref(null)

const periodLabel = computed(() => periodRange(period.value, year.value).label)

async function load() {
  error.value = ''
  try {
    const { from, to } = periodRange(period.value, year.value)
    s.value = await treasuryApi.summary({ from, to, year: year.value })
  } catch (err) {
    error.value = err.message
  }
}
watch([year, period], load)
onMounted(load)

const cards = computed(() => {
  const x = s.value || {}
  return [
    { label: 'Opening Balance', value: peso(x.openingBalance) },
    { label: 'Total Income', value: peso(x.totalIncome), tone: 'text-success' },
    { label: 'Total Expenses', value: peso(x.totalExpenses), tone: 'text-error' },
    { label: 'Closing Balance', value: peso(x.closingBalance), tone: 'text-primary' },
    { label: 'Asset Value', value: peso(x.assets?.value) }
  ]
})

const tables = computed(() => [
  { title: 'Income by Source', rows: s.value?.incomeByCategory || [], total: s.value?.totalIncome || 0 },
  { title: 'Expenses by Category', rows: s.value?.expenseByCategory || [], total: s.value?.totalExpenses || 0 }
])

useChart(
  barCanvas,
  (x) => ({
    type: 'bar',
    data: {
      labels: MONTHS.map((m) => m.slice(0, 3)),
      datasets: [
        { label: 'Income', data: x.monthly.map((m) => m.income), backgroundColor: FLAG.blue, borderRadius: 4 },
        { label: 'Expenses', data: x.monthly.map((m) => m.expenses), backgroundColor: FLAG.red, borderRadius: 4 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom' }, tooltip: { ...tooltipStyle, callbacks: { label: (c) => ` ${c.dataset.label}: ${peso(c.raw)}` } } },
      scales: { y: { beginAtZero: true, ticks: { callback: (v) => '₱' + Number(v).toLocaleString() } }, x: { grid: { display: false } } }
    }
  }),
  s
)

useChart(
  pieCanvas,
  (x) =>
    x.expenseByCategory.length
      ? {
          type: 'doughnut',
          data: {
            labels: x.expenseByCategory.map((r) => r.label),
            datasets: [
              {
                data: x.expenseByCategory.map((r) => r.amount),
                backgroundColor: [FLAG.red, FLAG.blue, FLAG.gold, FLAG.blueLight, FLAG.redLight, FLAG.bluePale, FLAG.slate],
                borderWidth: 0
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%',
            plugins: { legend: { position: 'bottom', labels: { boxWidth: 10 } }, tooltip: { ...tooltipStyle, callbacks: { label: (c) => ` ${peso(c.raw)}` } } }
          }
        }
      : null,
  s
)
</script>
