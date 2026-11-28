import { ref } from 'vue'
import { useUsers } from './useUsers'

const plain = (v) => JSON.parse(JSON.stringify(v))

function userId() {
  const { currentUser } = useUsers()
  return currentUser.value?.user_id ?? null
}

async function call(promise) {
  const res = await promise
  if (!res?.success) throw new Error(res?.error || 'Something went wrong')
  return res
}

/** List / save / delete one kind of treasury record ("collections", "assets", ...). */
export function useTreasuryEntity(entity) {
  const rows = ref([])
  const loading = ref(false)
  const error = ref('')

  const load = async () => {
    loading.value = true
    error.value = ''
    try {
      const res = await call(window.api.treasuryList(entity))
      rows.value = res.rows
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const save = async (row) => {
    const res = await call(window.api.treasurySave(entity, plain(row), userId()))
    await load()
    return res
  }

  const remove = async (id) => {
    const res = await call(window.api.treasuryDelete(entity, id, userId()))
    await load()
    return res
  }

  return { rows, loading, error, load, save, remove }
}

export const treasuryApi = {
  nextNumbers: (date) => call(window.api.treasuryNextNumbers(date)),
  voidCollection: (id, reason) => call(window.api.treasuryVoidCollection(id, reason, userId())),
  payPermitFee: (feeId, payment) => call(window.api.treasuryPayPermitFee(feeId, plain(payment), userId())),
  lookups: async () => (await call(window.api.treasuryLookups())),
  getSettings: async () => (await call(window.api.treasuryGetSettings())).settings,
  saveSettings: (settings) => call(window.api.treasurySaveSettings(plain(settings), userId())),
  getMonthlyReport: async (year, month) => (await call(window.api.treasuryGetMonthlyReport(year, month))).report,
  saveMonthlyReport: (report) => call(window.api.treasurySaveMonthlyReport(plain(report), userId())),
  summary: async (params) => (await call(window.api.treasurySummary(plain(params || {})))).summary
}

// ---------------------------------------------------------------------------
// Formatting helpers
// ---------------------------------------------------------------------------
export const peso = (n) =>
  '₱ ' + Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const formatDate = (d) => {
  if (!d) return '—'
  const date = new Date(String(d).length === 10 ? d + 'T00:00:00' : d)
  return Number.isNaN(date.getTime())
    ? d
    : date.toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })
}

export const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

// Collection categories used across the income screens
export const INCOME_CATEGORIES = [
  'NTA Share (National Tax Allotment)',
  'Real Property Tax Share',
  'Barangay Clearance',
  'Certificate',
  'Business Permit',
  'Community Tax',
  'Rental / Use of Facilities',
  'Fines & Penalties',
  'Donation',
  'Others'
]
export const HOUSEHOLD_CATEGORIES = ['Solid Waste Fee', 'Barangay Fund', 'Disaster Fund', 'Other Household Fee']
