<template>
  <TreasuryCrud
    title="Annual Budget"
    subtitle="Approved annual budget per year, compared with appropriations and actual spending."
    entity="budgets"
    pk="budget_id"
    noun="annual budget"
    add-label="Add Budget Year"
    :columns="columns"
    :fields="fields"
    :filters="filters"
    :search-keys="['year', 'remarks']"
    search-placeholder="Search year"
    :stats="stats"
    :defaults="() => ({ year: new Date().getFullYear(), status: 'Pending', amount: null })"
    :page-size="50"
  />
</template>

<script setup>
import TreasuryCrud from '../../../../components/treasury/TreasuryCrud.vue'
import { peso } from '../../../../composables/useTreasury'

const pct = (a, b) => (b ? `${((a / b) * 100).toFixed(1)}%` : '—')

const columns = [
  { key: 'year', label: 'Year', class: 'font-bold' },
  { key: 'amount', label: 'Budget', type: 'money' },
  { key: 'appropriated', label: 'Appropriated', type: 'money' },
  { key: 'spent', label: 'Spent', type: 'money' },
  { key: 'balance', label: 'Remaining', type: 'money', value: (r) => r.amount - r.spent },
  { key: 'used_pct', label: 'Used', value: (r) => pct(r.spent, r.amount) },
  { key: 'approved_date', label: 'Approved', type: 'date' },
  { key: 'status', label: 'Status', type: 'badge', badge: (r) => (r.status === 'Approved' ? 'badge-success' : 'badge-warning') }
]

const fields = [
  { key: 'year', label: 'Year', type: 'number', required: true, step: '1', min: 2000 },
  { key: 'amount', label: 'Budget Amount (₱)', type: 'number', required: true, step: '0.01' },
  { key: 'status', label: 'Status', type: 'select', options: ['Pending', 'Approved'], required: true },
  { key: 'approved_date', label: 'Date Approved', type: 'date' },
  { key: 'remarks', label: 'Remarks (e.g. ordinance no.)', type: 'textarea', span: 2 }
]

const filters = [{ key: 'status', label: 'Status', options: ['Pending', 'Approved'] }]

function stats(all) {
  const y = new Date().getFullYear()
  const cur = all.find((b) => b.year === y)
  return [
    { label: `${y} Budget`, value: cur ? peso(cur.amount) : 'Not set', tone: 'primary', note: cur?.status || '' },
    { label: `${y} Appropriated`, value: peso(cur?.appropriated), note: cur ? pct(cur.appropriated, cur.amount) + ' of budget' : '' },
    { label: `${y} Spent`, value: peso(cur?.spent), tone: 'error', note: cur ? pct(cur.spent, cur.amount) + ' of budget' : '' },
    { label: `${y} Remaining`, value: peso(cur ? cur.amount - cur.spent : 0), tone: 'success' }
  ]
}
</script>
