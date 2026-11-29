<template>
  <TreasuryCrud
    title="Appropriations"
    subtitle="Budget allocated to each office or program. Charge disbursements to an appropriation to track its use."
    entity="appropriations"
    pk="appropriation_id"
    noun="appropriation"
    add-label="Add Appropriation"
    :columns="columns"
    :fields="fields"
    :filters="filters"
    :search-keys="['department', 'purpose']"
    search-placeholder="Search office / program"
    :stats="stats"
    :defaults="() => ({ year: new Date().getFullYear(), status: 'Active', amount: null })"
    :can-delete="(r) => !r.used"
  />
</template>

<script setup>
import TreasuryCrud from '../../../../components/treasury/TreasuryCrud.vue'
import { peso } from '../../../../composables/useTreasury'

const columns = [
  { key: 'year', label: 'Year' },
  { key: 'department', label: 'Office / Program', class: 'font-bold' },
  { key: 'purpose', label: 'Purpose' },
  { key: 'amount', label: 'Allocated', type: 'money' },
  { key: 'used', label: 'Used', type: 'money' },
  { key: 'balance', label: 'Balance', type: 'money', value: (r) => r.amount - r.used },
  { key: 'status', label: 'Status', type: 'badge', badge: (r) => (r.status === 'Active' ? 'badge-success badge-soft' : 'badge-ghost') }
]

const fields = [
  { key: 'year', label: 'Year', type: 'number', required: true, step: '1', min: 2000 },
  { key: 'department', label: 'Office / Program', required: true, placeholder: 'e.g. Health, BDRRMC, SK' },
  { key: 'purpose', label: 'Purpose', span: 2 },
  { key: 'amount', label: 'Amount (₱)', type: 'number', required: true, step: '0.01' },
  { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Closed'], required: true }
]

const filters = [
  { key: 'year', label: 'Year', options: (lk, rows) => [...new Set(rows.map((r) => r.year))].sort((a, b) => b - a) },
  { key: 'status', label: 'Status', options: ['Active', 'Closed'] }
]

function stats(all, visible) {
  const allocated = visible.reduce((a, r) => a + r.amount, 0)
  const used = visible.reduce((a, r) => a + r.used, 0)
  return [
    { label: 'Allocated (filtered)', value: peso(allocated), tone: 'primary' },
    { label: 'Used', value: peso(used), tone: 'error' },
    { label: 'Balance', value: peso(allocated - used), tone: 'success' },
    { label: 'Over Budget', value: visible.filter((r) => r.used > r.amount).length.toLocaleString(), tone: 'error' }
  ]
}
</script>
