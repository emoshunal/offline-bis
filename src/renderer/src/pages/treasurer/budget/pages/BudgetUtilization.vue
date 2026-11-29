<template>
  <div class="space-y-5 mt-4 overflow-y-auto max-h-[85vh] pr-1">
    <div class="flex flex-wrap justify-between items-end gap-3">
      <div>
        <h1 class="text-2xl font-black">Budget Utilization</h1>
        <p class="text-sm text-muted-foreground">
          Spending (Approved and Paid vouchers) against each appropriation.
        </p>
      </div>
      <select v-model.number="year" class="select select-sm w-32">
        <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
      </select>
    </div>

    <div v-if="error" role="alert" class="alert alert-error alert-soft text-sm">{{ error }}</div>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="bg-base-100 border border-base-300 rounded-2xl p-4">
        <p class="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Annual Budget</p>
        <p class="text-xl font-black text-primary">{{ budget ? peso(budget.amount) : 'Not set' }}</p>
        <p class="text-[11px] text-muted-foreground">{{ budget?.status || '' }}</p>
      </div>
      <div class="bg-base-100 border border-base-300 rounded-2xl p-4">
        <p class="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Appropriated</p>
        <p class="text-xl font-black">{{ peso(totals.allocated) }}</p>
      </div>
      <div class="bg-base-100 border border-base-300 rounded-2xl p-4">
        <p class="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Used</p>
        <p class="text-xl font-black text-error">{{ peso(totals.used) }}</p>
        <p class="text-[11px] text-muted-foreground">{{ pct(totals.used, totals.allocated) }} of appropriations</p>
      </div>
      <div class="bg-base-100 border border-base-300 rounded-2xl p-4">
        <p class="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Not charged to an appropriation</p>
        <p class="text-xl font-black text-warning">{{ peso(unassigned) }}</p>
      </div>
    </div>

    <div class="bg-base-100 border border-base-300 rounded-2xl shadow-sm overflow-x-auto">
      <table class="table table-sm">
        <thead class="bg-muted/60">
          <tr>
            <th>Office / Program</th>
            <th>Purpose</th>
            <th class="text-right">Allocated</th>
            <th class="text-right">Used</th>
            <th class="text-right">Balance</th>
            <th class="w-64">Utilization</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rowsForYear" :key="r.appropriation_id">
            <td class="font-bold">{{ r.department }}</td>
            <td>{{ r.purpose || '—' }}</td>
            <td class="text-right tabular-nums">{{ peso(r.amount) }}</td>
            <td class="text-right tabular-nums">{{ peso(r.used) }}</td>
            <td class="text-right tabular-nums" :class="r.amount - r.used < 0 ? 'text-error font-bold' : ''">
              {{ peso(r.amount - r.used) }}
            </td>
            <td>
              <div class="flex items-center gap-2">
                <progress class="progress w-40" :class="barClass(r)" :value="Math.min(r.used, r.amount)" :max="r.amount || 1"></progress>
                <span class="text-xs font-bold w-14 text-right">{{ pct(r.used, r.amount) }}</span>
              </div>
            </td>
          </tr>
          <tr v-if="!rowsForYear.length">
            <td colspan="6" class="text-center py-10 text-muted-foreground">
              No appropriations for {{ year }}. Add them under Budget → Appropriations.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useTreasuryEntity, treasuryApi, peso } from '../../../../composables/useTreasury'

const { rows, load, error } = useTreasuryEntity('appropriations')
const year = ref(new Date().getFullYear())
const summary = ref(null)

const years = computed(() => {
  const set = new Set(rows.value.map((r) => r.year))
  set.add(new Date().getFullYear())
  return [...set].sort((a, b) => b - a)
})
const rowsForYear = computed(() => rows.value.filter((r) => r.year === year.value))
const totals = computed(() => ({
  allocated: rowsForYear.value.reduce((a, r) => a + r.amount, 0),
  used: rowsForYear.value.reduce((a, r) => a + r.used, 0)
}))
const budget = computed(() => (summary.value?.budget?.status ? summary.value.budget : null))
const unassigned = computed(() => Math.max(0, (summary.value?.budget?.spent || 0) - totals.value.used))

const pct = (a, b) => (b ? `${((a / b) * 100).toFixed(1)}%` : '—')
const barClass = (r) => {
  const p = r.amount ? r.used / r.amount : 0
  return p > 1 ? 'progress-error' : p > 0.85 ? 'progress-warning' : 'progress-primary'
}

async function loadSummary() {
  try {
    summary.value = await treasuryApi.summary({ year: year.value })
  } catch (err) {
    error.value = err.message
  }
}

watch(year, loadSummary)
onMounted(() => Promise.all([load(), loadSummary()]))
</script>
