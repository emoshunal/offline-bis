<template>
  <div class="space-y-6 mt-4 overflow-y-auto max-h-[85vh] pr-1">
    <div class="flex flex-wrap justify-between items-end gap-3">
      <div>
        <h1 class="text-3xl font-black">Treasurer Dashboard</h1>
        <p class="text-sm text-muted-foreground">Year {{ year }} to date · updated {{ updated || '…' }}</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <RouterLink to="/treasurer/collections" class="btn btn-primary btn-sm">+ Record Collection</RouterLink>
        <RouterLink to="/treasurer/disbursements" class="btn btn-secondary btn-sm">+ New Disbursement</RouterLink>
        <button class="btn btn-accent btn-sm" :disabled="backingUp" @click="backup">
          <span v-if="backingUp" class="loading loading-spinner loading-xs"></span>
          Backup Data
        </button>
        <button class="btn btn-ghost btn-sm" @click="load">Refresh</button>
      </div>
    </div>

    <div v-if="message" role="alert" class="alert text-sm" :class="messageType === 'error' ? 'alert-error' : 'alert-success'">
      {{ message }}
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <RouterLink v-for="c in cards" :key="c.label" :to="c.to"
        class="relative overflow-hidden bg-base-100 border border-base-300 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
        <div class="absolute inset-x-0 top-0 h-1" :class="c.bar"></div>
        <p class="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{{ c.label }}</p>
        <p class="text-2xl font-black mt-1" :class="c.tone">{{ c.value }}</p>
        <p class="text-xs text-muted-foreground mt-1">{{ c.note }}</p>
      </RouterLink>
    </div>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <RouterLink v-for="a in alerts" :key="a.label" :to="a.to"
        class="flex items-center justify-between bg-base-100 border border-base-300 rounded-xl px-4 py-3 hover:border-primary/40">
        <span class="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{{ a.label }}</span>
        <span class="text-sm font-black" :class="a.count ? a.tone : 'text-muted-foreground/70'">{{ a.value }}</span>
      </RouterLink>
    </div>

    <h2 class="text-lg font-black pt-2">Financial Overview</h2>
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2"><IncomeVsExpenseChart :summary="s" /></div>
      <TopIncomeSourcesChart :summary="s" />
    </div>

    <h2 class="text-lg font-black pt-2">Assets &amp; Inventory</h2>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <AssetCategoryChart :summary="s" />
      <MaintenanceScheduleChart :summary="s" />
      <InventoryStatusChart :summary="s" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { treasuryApi, peso } from '../../../composables/useTreasury'
import { useUsers } from '../../../composables/useUsers'
import IncomeVsExpenseChart from './components/IncomeExpenseChart.vue'
import TopIncomeSourcesChart from './components/TopIncomeSourcesChart.vue'
import AssetCategoryChart from './components/AssetCategoryChart.vue'
import MaintenanceScheduleChart from './components/MaintenanceScheduleChart.vue'
import InventoryStatusChart from './components/InventoryStatusChart.vue'

const year = new Date().getFullYear()
const s = ref(null)
const updated = ref('')
const message = ref('')
const messageType = ref('success')
const backingUp = ref(false)
const { currentUser } = useUsers()

async function load() {
  try {
    s.value = await treasuryApi.summary({ year })
    updated.value = new Date().toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })
  } catch (err) {
    message.value = err.message
    messageType.value = 'error'
  }
}
onMounted(load)

const thisMonth = computed(() => s.value?.monthly[new Date().getMonth()] || { income: 0, expenses: 0 })

const cards = computed(() => {
  const x = s.value || {}
  const b = x.budget || {}
  return [
    { label: 'Income (YTD)', value: peso(x.totalIncome), tone: 'text-success', bar: 'bg-primary', note: `${peso(thisMonth.value.income)} this month`, to: '/treasurer/collections' },
    { label: 'Expenses (YTD)', value: peso(x.totalExpenses), tone: 'text-error', bar: 'bg-secondary', note: `${peso(thisMonth.value.expenses)} this month`, to: '/treasurer/disbursements' },
    { label: 'Cash Balance', value: peso(x.closingBalance), tone: 'text-primary', bar: 'bg-accent', note: 'All receipts less all spending to date', to: '/treasurer/financial-summary' },
    {
      label: 'Budget Used',
      value: b.amount ? `${((b.spent / b.amount) * 100).toFixed(1)}%` : 'No budget',
      tone: '',
      bar: 'bg-primary',
      note: b.amount ? `${peso(b.spent)} of ${peso(b.amount)}` : `Set the ${year} budget`,
      to: '/treasurer/annual-budget'
    }
  ]
})

const alerts = computed(() => {
  const x = s.value || {}
  return [
    { label: 'Unpaid permit fees', count: x.pendingPermitFees?.count, value: `${x.pendingPermitFees?.count || 0} · ${peso(x.pendingPermitFees?.amount)}`, tone: 'text-warning', to: '/treasurer/business-fees' },
    { label: 'Vouchers for approval', count: x.pendingDisbursements?.count, value: `${x.pendingDisbursements?.count || 0}`, tone: 'text-warning', to: '/treasurer/disbursements' },
    { label: 'Open maintenance', count: x.maintenance?.openCount, value: `${x.maintenance?.openCount || 0}`, tone: 'text-info', to: '/treasurer/maintenance' },
    { label: 'Low / out of stock', count: (x.inventory?.lowStock || 0) + (x.inventory?.outOfStock || 0), value: `${(x.inventory?.lowStock || 0) + (x.inventory?.outOfStock || 0)}`, tone: 'text-error', to: '/treasurer/inventory' }
  ]
})

async function backup() {
  backingUp.value = true
  message.value = ''
  try {
    const res = await window.api.backupDatabase(currentUser.value?.user_id)
    if (res.canceled) return
    if (!res.success) throw new Error(res.error)
    message.value = `Backup saved to ${res.filePath}`
    messageType.value = 'success'
  } catch (err) {
    message.value = err.message
    messageType.value = 'error'
  } finally {
    backingUp.value = false
  }
}
</script>
