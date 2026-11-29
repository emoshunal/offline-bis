<template>
  <div class="space-y-5 mt-4 overflow-y-auto max-h-[85vh] pr-1 print:max-h-none print:overflow-visible print:mt-0">
    <div class="flex flex-wrap justify-between items-end gap-3 print:hidden">
      <div>
        <h1 class="text-2xl font-black">Monthly Report</h1>
        <p class="text-sm text-muted-foreground">Collections and disbursements for one month, with the treasurer's remarks.</p>
      </div>
      <div class="flex gap-2">
        <select v-model.number="month" class="select select-sm w-36">
          <option v-for="(m, i) in MONTHS" :key="m" :value="i + 1">{{ m }}</option>
        </select>
        <select v-model.number="year" class="select select-sm w-28">
          <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
        </select>
        <button class="btn btn-primary btn-sm" :disabled="!s" @click="print">Print</button>
      </div>
    </div>

    <div v-if="error" role="alert" class="alert alert-error alert-soft text-sm">{{ error }}</div>

    <div class="hidden print:block text-center mb-4">
      <p class="text-xs">Barangay {{ env.barangayName }}, {{ env.barangayMunicipality }}, {{ env.barangayProvince }}</p>
      <h1 class="text-lg font-black uppercase">Monthly Report of Collections and Disbursements</h1>
      <p class="text-sm">{{ MONTHS[month - 1] }} {{ year }} · {{ report.status }}</p>
    </div>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div v-for="c in cards" :key="c.label" class="bg-base-100 border border-base-300 rounded-2xl p-4">
        <p class="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{{ c.label }}</p>
        <p class="text-lg font-black mt-1" :class="c.tone">{{ c.value }}</p>
      </div>
    </div>

    <div class="grid lg:grid-cols-2 gap-6">
      <div class="bg-base-100 border border-base-300 rounded-2xl overflow-hidden">
        <h2 class="font-bold px-5 pt-4">Collections ({{ s?.incomeItems.length || 0 }})</h2>
        <table class="table table-xs">
          <thead><tr><th>Date</th><th>OR No.</th><th>Payer</th><th>Category</th><th class="text-right">Amount</th></tr></thead>
          <tbody>
            <tr v-for="(i, idx) in s?.incomeItems || []" :key="idx">
              <td>{{ formatDate(i.date) }}</td><td class="font-mono">{{ i.or_number }}</td><td>{{ i.payer }}</td>
              <td>{{ i.category }}</td><td class="text-right tabular-nums">{{ peso(i.amount) }}</td>
            </tr>
            <tr v-if="s && !s.incomeItems.length"><td colspan="5" class="text-center py-6 text-muted-foreground">No collections this month</td></tr>
          </tbody>
          <tfoot><tr><th colspan="4">Total</th><th class="text-right">{{ peso(s?.totalIncome) }}</th></tr></tfoot>
        </table>
      </div>
      <div class="bg-base-100 border border-base-300 rounded-2xl overflow-hidden">
        <h2 class="font-bold px-5 pt-4">Disbursements ({{ s?.expenseItems.length || 0 }})</h2>
        <table class="table table-xs">
          <thead><tr><th>Date</th><th>DV No.</th><th>Payee</th><th>Category</th><th class="text-right">Amount</th></tr></thead>
          <tbody>
            <tr v-for="(e, idx) in s?.expenseItems || []" :key="idx">
              <td>{{ formatDate(e.date) }}</td><td class="font-mono">{{ e.voucher_no }}</td><td>{{ e.payee }}</td>
              <td>{{ e.category || '—' }}</td><td class="text-right tabular-nums">{{ peso(e.amount) }}</td>
            </tr>
            <tr v-if="s && !s.expenseItems.length"><td colspan="5" class="text-center py-6 text-muted-foreground">No disbursements this month</td></tr>
          </tbody>
          <tfoot><tr><th colspan="4">Total</th><th class="text-right">{{ peso(s?.totalExpenses) }}</th></tr></tfoot>
        </table>
      </div>
    </div>

    <div class="bg-base-100 border border-base-300 rounded-2xl p-5">
      <div class="flex justify-between items-center mb-2">
        <h2 class="font-bold">Remarks</h2>
        <span class="badge" :class="report.status === 'Finalized' ? 'badge-success' : 'badge-warning'">{{ report.status }}</span>
      </div>
      <textarea
        v-model="report.remarks"
        class="textarea w-full print:border-none print:p-0"
        rows="3"
        :disabled="report.status === 'Finalized'"
        placeholder="Notes for this month's report"
      ></textarea>
      <div class="flex justify-end gap-2 mt-3 print:hidden">
        <span v-if="savedMsg" class="text-xs text-success self-center">{{ savedMsg }}</span>
        <template v-if="report.status !== 'Finalized'">
          <button class="btn btn-sm btn-ghost" @click="saveReport('Draft')">Save Draft</button>
          <button class="btn btn-sm btn-primary" @click="saveReport('Finalized')">Finalize</button>
        </template>
        <button v-else class="btn btn-sm btn-ghost" @click="saveReport('Draft')">Reopen as Draft</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { treasuryApi, peso, formatDate, MONTHS } from '../../../../composables/useTreasury'
import { periodRange } from '../periods'

const env = window.env || {}
const now = new Date()
const month = ref(now.getMonth() + 1)
const year = ref(now.getFullYear())
const years = Array.from({ length: 6 }, (_, i) => now.getFullYear() - i)
const s = ref(null)
const report = ref({ remarks: '', status: 'Draft' })
const error = ref('')
const savedMsg = ref('')

async function load() {
  error.value = ''
  savedMsg.value = ''
  try {
    const { from, to } = periodRange(`m${month.value}`, year.value)
    const [summary, rep] = await Promise.all([
      treasuryApi.summary({ from, to, year: year.value }),
      treasuryApi.getMonthlyReport(year.value, month.value)
    ])
    s.value = summary
    report.value = { remarks: rep.remarks || '', status: rep.status || 'Draft' }
  } catch (err) {
    error.value = err.message
  }
}
watch([month, year], load)
onMounted(load)

const cards = computed(() => [
  { label: 'Beginning Balance', value: peso(s.value?.openingBalance) },
  { label: 'Collections', value: peso(s.value?.totalIncome), tone: 'text-success' },
  { label: 'Disbursements', value: peso(s.value?.totalExpenses), tone: 'text-error' },
  { label: 'Ending Balance', value: peso(s.value?.closingBalance), tone: 'text-primary' }
])

async function saveReport(status) {
  try {
    await treasuryApi.saveMonthlyReport({ year: year.value, month: month.value, remarks: report.value.remarks, status })
    report.value.status = status
    savedMsg.value = status === 'Finalized' ? 'Report finalized.' : 'Saved.'
  } catch (err) {
    error.value = err.message
  }
}

function print() {
  window.print()
}
</script>
