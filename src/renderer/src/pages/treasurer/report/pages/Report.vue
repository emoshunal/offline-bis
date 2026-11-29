<template>
  <div class="space-y-5 mt-4 overflow-y-auto max-h-[85vh] pr-1 print:max-h-none print:overflow-visible print:mt-0">
    <div class="print:hidden">
      <h1 class="text-2xl font-black">Generate Financial Report</h1>
      <p class="text-sm text-muted-foreground">Statement of receipts and disbursements for a month, quarter or year.</p>
    </div>

    <form class="bg-base-100 border border-base-300 rounded-2xl p-5 grid grid-cols-2 md:grid-cols-6 gap-4 items-end print:hidden" @submit.prevent="generate">
      <label class="flex flex-col gap-1">
        <span class="text-xs font-bold">Report type</span>
        <select v-model="type" class="select select-sm">
          <option value="monthly">Monthly</option>
          <option value="quarterly">Quarterly</option>
          <option value="annual">Annual</option>
        </select>
      </label>
      <label v-if="type === 'monthly'" class="flex flex-col gap-1">
        <span class="text-xs font-bold">Month</span>
        <select v-model.number="month" class="select select-sm">
          <option v-for="(m, i) in MONTHS" :key="m" :value="i + 1">{{ m }}</option>
        </select>
      </label>
      <label v-if="type === 'quarterly'" class="flex flex-col gap-1">
        <span class="text-xs font-bold">Quarter</span>
        <select v-model.number="quarter" class="select select-sm">
          <option v-for="q in 4" :key="q" :value="q">Q{{ q }}</option>
        </select>
      </label>
      <label class="flex flex-col gap-1">
        <span class="text-xs font-bold">Year</span>
        <select v-model.number="year" class="select select-sm">
          <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
        </select>
      </label>
      <label class="flex flex-col gap-1">
        <span class="text-xs font-bold">Prepared by</span>
        <input v-model="preparedBy" class="input input-sm" />
      </label>
      <label class="flex flex-col gap-1">
        <span class="text-xs font-bold">Noted by</span>
        <input v-model="notedBy" class="input input-sm" />
      </label>
      <button class="btn btn-primary btn-sm" :disabled="loading">
        <span v-if="loading" class="loading loading-spinner loading-xs"></span>
        Generate
      </button>
    </form>

    <div v-if="error" role="alert" class="alert alert-error alert-soft text-sm print:hidden">{{ error }}</div>

    <template v-if="s">
      <div class="flex justify-end gap-2 print:hidden">
        <button class="btn btn-sm" @click="print">Print</button>
        <button class="btn btn-sm btn-primary" @click="savePdf">Save as PDF</button>
      </div>

      <div class="bg-white text-black border border-base-300 rounded-2xl p-10 print:border-none print:p-0 print:rounded-none">
        <div class="flex items-center gap-4 border-b-2 border-black pb-3">
          <img :src="logo" class="w-16 h-16 object-contain" />
          <div class="flex-1 text-center leading-tight">
            <p class="text-xs">Republic of the Philippines</p>
            <p class="text-xs">Province of {{ env.barangayProvince }} · Municipality of {{ env.barangayMunicipality }}</p>
            <p class="font-black uppercase">Barangay {{ env.barangayName }}</p>
            <p class="text-xs">Office of the Barangay Treasurer</p>
          </div>
          <div class="w-16"></div>
        </div>

        <h2 class="text-center font-black uppercase mt-5">Statement of Receipts and Disbursements</h2>
        <p class="text-center text-sm">{{ range.label }}</p>

        <table class="w-full text-sm mt-6">
          <tbody>
            <tr><td class="py-1">Beginning balance</td><td class="text-right tabular-nums">{{ peso(s.openingBalance) }}</td></tr>
          </tbody>
        </table>

        <h3 class="font-bold uppercase text-xs mt-5 border-b border-black pb-1">Receipts</h3>
        <table class="w-full text-sm">
          <tbody>
            <tr v-for="r in s.incomeByCategory" :key="r.label">
              <td class="py-1 pl-4">{{ r.label }} <span class="text-black/50 text-xs">({{ r.count }} OR)</span></td>
              <td class="text-right tabular-nums">{{ peso(r.amount) }}</td>
            </tr>
            <tr v-if="!s.incomeByCategory.length"><td class="py-1 pl-4 italic text-black/50">No receipts</td><td></td></tr>
            <tr class="font-bold border-t border-black/40"><td class="py-1">Total receipts</td><td class="text-right tabular-nums">{{ peso(s.totalIncome) }}</td></tr>
          </tbody>
        </table>

        <h3 class="font-bold uppercase text-xs mt-5 border-b border-black pb-1">Disbursements</h3>
        <table class="w-full text-sm">
          <tbody>
            <tr v-for="r in s.expenseByCategory" :key="r.label">
              <td class="py-1 pl-4">{{ r.label }} <span class="text-black/50 text-xs">({{ r.count }} DV)</span></td>
              <td class="text-right tabular-nums">{{ peso(r.amount) }}</td>
            </tr>
            <tr v-if="!s.expenseByCategory.length"><td class="py-1 pl-4 italic text-black/50">No disbursements</td><td></td></tr>
            <tr class="font-bold border-t border-black/40"><td class="py-1">Total disbursements</td><td class="text-right tabular-nums">{{ peso(s.totalExpenses) }}</td></tr>
          </tbody>
        </table>

        <table class="w-full text-sm mt-5">
          <tbody>
            <tr><td class="py-1">Net receipts / (disbursements)</td><td class="text-right tabular-nums">{{ peso(s.net) }}</td></tr>
            <tr class="font-black border-t-2 border-b-4 border-double border-black">
              <td class="py-2">Ending balance</td><td class="text-right tabular-nums">{{ peso(s.closingBalance) }}</td>
            </tr>
          </tbody>
        </table>

        <div class="grid grid-cols-2 gap-16 mt-16 text-sm">
          <div class="text-center">
            <p class="text-xs text-left mb-8">Prepared by:</p>
            <p class="border-b border-black font-bold uppercase">{{ preparedBy || ' ' }}</p>
            <p class="text-xs">Barangay Treasurer</p>
          </div>
          <div class="text-center">
            <p class="text-xs text-left mb-8">Noted by:</p>
            <p class="border-b border-black font-bold uppercase">{{ notedBy || ' ' }}</p>
            <p class="text-xs">Punong Barangay</p>
          </div>
        </div>
        <p class="text-[10px] text-black/40 mt-8">Generated {{ new Date().toLocaleString('en-PH') }} · Barangay Information System</p>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { treasuryApi, peso, MONTHS } from '../../../../composables/useTreasury'
import { useUsers } from '../../../../composables/useUsers'
import { periodRange } from '../../reports/periods'
import { useReceiptSettings } from '../../receipts/useReceiptSettings'
import defaultLogo from '../../../../assets/barangay-logo.png'

const env = window.env || {}
const now = new Date()
const type = ref('monthly')
const month = ref(now.getMonth() + 1)
const quarter = ref(Math.floor(now.getMonth() / 3) + 1)
const year = ref(now.getFullYear())
const years = Array.from({ length: 6 }, (_, i) => now.getFullYear() - i)

const { currentUser } = useUsers()
const { settings, loadSettings } = useReceiptSettings()
const preparedBy = ref(currentUser.value?.fullname || '')
const notedBy = ref(env.barangayChairman || '')
const logo = computed(() => settings.value.logo || defaultLogo)

const s = ref(null)
const loading = ref(false)
const error = ref('')

const range = computed(() =>
  periodRange(type.value === 'monthly' ? `m${month.value}` : type.value === 'quarterly' ? `q${quarter.value}` : 'year', year.value)
)

async function generate() {
  loading.value = true
  error.value = ''
  try {
    s.value = await treasuryApi.summary({ from: range.value.from, to: range.value.to, year: year.value })
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

function print() {
  window.print()
}

async function savePdf() {
  const name = `financial-report-${range.value.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`
  const res = await window.api.printToPDF({ filename: name, pageSize: 'A4' })
  if (res?.error) error.value = res.error
}

onMounted(async () => {
  await loadSettings().catch(() => {})
  if (settings.value.treasurer && !preparedBy.value) preparedBy.value = settings.value.treasurer
})
</script>
